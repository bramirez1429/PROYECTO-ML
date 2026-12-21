import { Injectable } from '@nestjs/common';
import { NotificationPayloadDto } from '../dto/notification-payload.dto';
import { NotificationChannel } from '../interfaces/notification-channel.interface';

@Injectable()
export class EmailNotificationChannel implements NotificationChannel {
  readonly name = 'email';

  async send(payload: NotificationPayloadDto): Promise<void> {
    const subject =
      payload.priority === 'CRITICAL'
        ? 'Nueva consulta de prioridad crítica'
        : 'Nueva consulta de prioridad alta';
    console.log(
      `[NOTIFICATION][EMAIL]\nSeller ID: ${payload.sellerId}\nRecipient: ${payload.recipient}\nOrder: ${payload.orderNumber}\nQuestion ID: ${payload.questionId}\nPriority: ${payload.priority}\nSubject: ${subject}\nTimestamp: ${payload.timestamp.toISOString()}\nStatus: SIMULATED`,
    );
  }
}
