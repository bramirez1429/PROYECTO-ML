import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuestionPriority } from '../questions/enums/question-priority.enum';
import { NotificationPayloadDto } from './dto/notification-payload.dto';
import { NotificationDelivery } from './entities/notification-delivery.entity';
import {
  NOTIFICATION_CHANNELS,
  NotificationChannel,
} from './interfaces/notification-channel.interface';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly pendingDeliveries = new Map<string, Promise<void>>();

  constructor(
    @InjectRepository(NotificationDelivery)
    private readonly deliveries: Repository<NotificationDelivery>,
    @Inject(NOTIFICATION_CHANNELS) private readonly channels: NotificationChannel[],
  ) {}

  async notifyPriority(payload: NotificationPayloadDto): Promise<void> {
    if (!this.shouldNotify(payload.priority)) return;
    await Promise.all(this.channels.map((channel) => this.deliver(channel, payload)));
  }

  async retryFailed(payload: NotificationPayloadDto): Promise<void> {
    await this.notifyPriority(payload);
  }

  private async deliver(
    channel: NotificationChannel,
    payload: NotificationPayloadDto,
  ): Promise<void> {
    const key = `${payload.questionId}:${payload.priority}:${channel.name}`;
    const pending = this.pendingDeliveries.get(key);
    if (pending) return pending;
    const delivery = this.deliverOnce(channel, payload);
    this.pendingDeliveries.set(key, delivery);
    try {
      await delivery;
    } finally {
      this.pendingDeliveries.delete(key);
    }
  }

  private async deliverOnce(
    channel: NotificationChannel,
    payload: NotificationPayloadDto,
  ): Promise<void> {
    let delivery = await this.deliveries.findOne({
      where: { questionId: payload.questionId, priority: payload.priority, channel: channel.name },
    });
    if (delivery?.delivered) return;
    if (!delivery) {
      try {
        delivery = await this.deliveries.save(
          this.deliveries.create({
            questionId: payload.questionId,
            priority: payload.priority,
            channel: channel.name,
            delivered: false,
            lastError: null,
          }),
        );
      } catch {
        delivery = await this.deliveries.findOne({
          where: {
            questionId: payload.questionId,
            priority: payload.priority,
            channel: channel.name,
          },
        });
        if (!delivery || delivery.delivered) return;
      }
    }
    try {
      await channel.send(payload);
      await this.deliveries.save({ ...delivery, delivered: true, lastError: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido en el canal.';
      await this.deliveries.save({ ...delivery, delivered: false, lastError: message });
      this.logger.error(
        `No se pudo entregar notificación ${channel.name} para la pregunta ${payload.questionId}: ${message}`,
      );
    }
  }

  private shouldNotify(
    priority: QuestionPriority,
  ): priority is QuestionPriority.HIGH | QuestionPriority.CRITICAL {
    return priority === QuestionPriority.HIGH || priority === QuestionPriority.CRITICAL;
  }
}
