import { NotificationPayloadDto } from '../dto/notification-payload.dto';

export interface NotificationChannel {
  readonly name: string;
  send(payload: NotificationPayloadDto): Promise<void>;
}

export const NOTIFICATION_CHANNELS = Symbol('NOTIFICATION_CHANNELS');
