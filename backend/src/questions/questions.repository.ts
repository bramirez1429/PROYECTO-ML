import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { FilterQuestionsDto } from './dto/filter-questions.dto';
import { Question } from './entities/question.entity';
import { QuestionStatus } from './enums/question-status.enum';

@Injectable()
export class QuestionsRepository {
  constructor(@InjectRepository(Question) private readonly questions: Repository<Question>) {}
  async list(sellerId: string, filters: FilterQuestionsDto, unresolvedOnly = false) {
    const query = this.questions
      .createQueryBuilder('question')
      .innerJoinAndSelect('question.order', 'order')
      .leftJoinAndSelect('question.orderItem', 'item')
      .where('order.sellerId = :sellerId', { sellerId });
    if (unresolvedOnly || !filters.includeResolved)
      query.andWhere('question.status != :resolved', { resolved: QuestionStatus.RESOLVED });
    if (filters.status) query.andWhere('question.status = :status', { status: filters.status });
    if (filters.priority)
      query.andWhere('question.priority = :priority', { priority: filters.priority });
    if (filters.orderNumber)
      query.andWhere('LOWER(order.orderNumber) LIKE :number', {
        number: `%${filters.orderNumber.toLowerCase()}%`,
      });
    if (filters.buyer) {
      const buyer = `%${filters.buyer.trim().toLowerCase()}%`;
      query.andWhere(
        new Brackets((where) =>
          where
            .where('LOWER(order.buyerName) LIKE :buyer', { buyer })
            .orWhere('LOWER(order.buyerEmail) LIKE :buyer', { buyer }),
        ),
      );
    }
    if (filters.dateFrom)
      query.andWhere('question.createdAt >= :from', { from: new Date(filters.dateFrom) });
    if (filters.dateTo)
      query.andWhere('question.createdAt <= :to', {
        to: new Date(`${filters.dateTo}T23:59:59.999Z`),
      });
    if (!filters.dateFrom && !filters.includeResolved && !unresolvedOnly)
      query.andWhere('question.createdAt >= :defaultFrom', {
        defaultFrom: new Date(Date.now() - 30 * 86_400_000),
      });
    query
      .orderBy('question.priorityScore', 'DESC')
      .addOrderBy('question.createdAt', 'ASC')
      .addOrderBy('question.id', 'ASC')
      .skip((filters.page - 1) * filters.limit)
      .take(filters.limit);
    return query.getManyAndCount();
  }
  async stats(sellerId: string, filters: FilterQuestionsDto) {
    const query = this.questions
      .createQueryBuilder('question')
      .innerJoin('question.order', 'order')
      .select('question.status', 'status')
      .addSelect('COUNT(question.id)', 'total')
      .where('order.sellerId = :sellerId', { sellerId });
    if (filters.priority)
      query.andWhere('question.priority = :priority', { priority: filters.priority });
    if (filters.orderNumber)
      query.andWhere('LOWER(order.orderNumber) LIKE :number', {
        number: `%${filters.orderNumber.toLowerCase()}%`,
      });
    if (filters.buyer) {
      const buyer = `%${filters.buyer.trim().toLowerCase()}%`;
      query.andWhere(
        new Brackets((where) =>
          where
            .where('LOWER(order.buyerName) LIKE :buyer', { buyer })
            .orWhere('LOWER(order.buyerEmail) LIKE :buyer', { buyer }),
        ),
      );
    }
    if (filters.dateFrom)
      query.andWhere('question.createdAt >= :from', { from: new Date(filters.dateFrom) });
    if (filters.dateTo)
      query.andWhere('question.createdAt <= :to', {
        to: new Date(`${filters.dateTo}T23:59:59.999Z`),
      });
    if (!filters.dateFrom)
      query.andWhere('question.createdAt >= :defaultFrom', {
        defaultFrom: new Date(Date.now() - 30 * 86_400_000),
      });
    return query.groupBy('question.status').getRawMany<{ status: QuestionStatus; total: string }>();
  }
  detail(sellerId: string, id: string) {
    return this.questions
      .createQueryBuilder('question')
      .innerJoinAndSelect('question.order', 'order')
      .leftJoinAndSelect('question.orderItem', 'item')
      .leftJoinAndSelect('question.replies', 'replies')
      .where('question.id = :id AND order.sellerId = :sellerId', { id, sellerId })
      .orderBy('replies.createdAt', 'ASC')
      .getOne();
  }
  byOrder(sellerId: string, orderId: string) {
    return this.questions
      .createQueryBuilder('question')
      .innerJoin('question.order', 'order', 'order.sellerId = :sellerId', { sellerId })
      .where('question.orderId = :orderId', { orderId })
      .orderBy('question.createdAt', 'DESC')
      .getMany();
  }
  pendingForRefresh(sellerId: string) {
    return this.questions
      .createQueryBuilder('question')
      .innerJoinAndSelect('question.order', 'order')
      .where('order.sellerId = :sellerId AND question.status != :resolved', {
        sellerId,
        resolved: QuestionStatus.RESOLVED,
      })
      .getMany();
  }
}
