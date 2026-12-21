import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'crypto';
import { DataSource, MoreThan, Repository } from 'typeorm';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Order } from '../orders/entities/order.entity';
import { CreateQuestionDto } from './dto/create-question.dto';
import { FilterQuestionsDto } from './dto/filter-questions.dto';
import { ReplyQuestionDto } from './dto/reply-question.dto';
import { OrderQuestionAccess } from './entities/order-question-access.entity';
import { QuestionReply } from './entities/question-reply.entity';
import { Question } from './entities/question.entity';
import { QuestionPriority } from './enums/question-priority.enum';
import { QuestionStatus, canTransitionQuestionStatus } from './enums/question-status.enum';
import { QuestionPriorityService } from './services/question-priority.service';
import { QuestionsRepository } from './questions.repository';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectRepository(Order) private readonly orders: Repository<Order>,
    @InjectRepository(OrderItem) private readonly items: Repository<OrderItem>,
    @InjectRepository(Question) private readonly questions: Repository<Question>,
    @InjectRepository(OrderQuestionAccess) private readonly access: Repository<OrderQuestionAccess>,
    private readonly dataSource: DataSource,
    private readonly repository: QuestionsRepository,
    private readonly priorities: QuestionPriorityService,
    private readonly notifications: NotificationsService,
  ) {}
  async list(sellerId: string, filters: FilterQuestionsDto, unresolvedOnly = false) {
    await this.refresh(sellerId);
    const [data, total] = await this.repository.list(sellerId, filters, unresolvedOnly);
    return {
      data,
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
      hasNextPage: filters.page * filters.limit < total,
    };
  }
  async stats(sellerId: string, filters: FilterQuestionsDto) {
    await this.refresh(sellerId);
    const rows = await this.repository.stats(sellerId, filters);
    return Object.values(QuestionStatus).reduce(
      (totals, status) => ({
        ...totals,
        [status]: Number(rows.find((row) => row.status === status)?.total ?? 0),
      }),
      {} as Record<QuestionStatus, number>,
    );
  }
  async detail(sellerId: string, id: string) {
    const result = await this.repository.detail(sellerId, id);
    if (!result) throw new NotFoundException('No se encontró la consulta.');
    return result;
  }
  async byOrder(sellerId: string, orderId: string) {
    const order = await this.orders.findOneBy({ id: orderId, sellerId });
    if (!order) throw new NotFoundException('No se encontró el pedido.');
    return this.repository.byOrder(sellerId, orderId);
  }
  async issueAccess(sellerId: string, orderId: string) {
    const order = await this.orders.findOneBy({ id: orderId, sellerId });
    if (!order) throw new NotFoundException('No se encontró el pedido.');
    const token = randomBytes(32).toString('base64url');
    await this.access.save({
      orderId,
      tokenHash: this.hash(token),
      expiresAt: new Date(Date.now() + 24 * 3_600_000),
    });
    return { token, expiresAt: new Date(Date.now() + 24 * 3_600_000) };
  }
  async create(orderId: string, token: string | undefined, dto: CreateQuestionDto) {
    await this.authorizeBuyer(orderId, token);
    const body = this.text(dto.body);
    const recent = await this.questions.count({
      where: { orderId, createdAt: MoreThan(new Date(Date.now() - 60_000)) },
    });
    if (recent >= 5)
      throw new HttpException(
        'Demasiadas consultas. Intentá nuevamente en un minuto.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    const order = await this.orders.findOneByOrFail({ id: orderId });
    let item: OrderItem | null = null;
    if (dto.orderItemId) {
      item = await this.items.findOneBy({ id: dto.orderItemId, orderId });
      if (!item) throw new ForbiddenException('El producto no pertenece al pedido.');
    }
    const evaluation = this.priorities.evaluate(body, new Date(), order.totalAmount);
    const question = await this.questions.save({
      orderId,
      orderItemId: item?.id ?? null,
      body,
      status: QuestionStatus.OPEN,
      priority: evaluation.priority,
      priorityScore: evaluation.score,
      notifiedPriority: null,
    });
    await this.notify(order, question);
    return question;
  }
  async reply(sellerId: string, id: string, dto: ReplyQuestionDto) {
    const body = this.text(dto.body);
    return this.dataSource.transaction(async (manager) => {
      const question = await manager
        .getRepository(Question)
        .createQueryBuilder('question')
        .innerJoin('question.order', 'order', 'order.sellerId = :sellerId', { sellerId })
        .where('question.id = :id', { id })
        .getOne();
      if (!question) throw new NotFoundException('No se encontró la consulta.');
      await manager.getRepository(QuestionReply).save({ questionId: id, sellerId, body });
      question.status = QuestionStatus.RESOLVED;
      question.resolvedAt = new Date();
      return manager.getRepository(Question).save(question);
    });
  }
  async updateStatus(sellerId: string, id: string, status: QuestionStatus) {
    const question = await this.detail(sellerId, id);
    if (!canTransitionQuestionStatus(question.status, status))
      throw new ConflictException('La transición de estado no es válida.');
    question.status = status;
    question.resolvedAt = status === QuestionStatus.RESOLVED ? new Date() : null;
    return this.questions.save(question);
  }
  private async authorizeBuyer(orderId: string, token?: string) {
    if (!token) throw new UnauthorizedException('Se requiere un token de acceso para el pedido.');
    const access = await this.access
      .createQueryBuilder('access')
      .addSelect('access.tokenHash')
      .where('access.orderId = :orderId AND access.tokenHash = :hash AND access.expiresAt > :now', {
        orderId,
        hash: this.hash(token),
        now: new Date(),
      })
      .getOne();
    if (!access) throw new ForbiddenException('El token de acceso no es válido o venció.');
  }
  private async refresh(sellerId: string) {
    const pending = await this.repository.pendingForRefresh(sellerId);
    for (const question of pending) {
      const next = this.priorities.evaluate(
        question.body,
        question.createdAt,
        question.order.totalAmount,
      );
      const previous = question.priority;
      if (next.score !== question.priorityScore || next.priority !== previous) {
        question.priorityScore = next.score;
        question.priority = next.priority;
        const saved = await this.questions.save(question);
        if (saved.status !== QuestionStatus.RESOLVED && next.priority !== previous)
          await this.notify(question.order, saved);
      }
    }
  }
  private text(value: string) {
    const text = value.trim();
    if (!text) throw new BadRequestException('El texto no puede estar vacío.');
    return text;
  }
  private hash(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
  private async notify(order: Order, question: Question) {
    if (question.status === QuestionStatus.RESOLVED || !this.eventPriority(question.priority))
      return;
    await this.notifications.notifyPriority({
      sellerId: order.sellerId,
      recipient: `${order.sellerId}@example.com`,
      orderNumber: order.orderNumber,
      questionId: question.id,
      priority: question.priority,
      timestamp: new Date(),
    });
  }
  private eventPriority(
    priority: QuestionPriority,
  ): priority is QuestionPriority.HIGH | QuestionPriority.CRITICAL {
    return priority === QuestionPriority.HIGH || priority === QuestionPriority.CRITICAL;
  }
}
