import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmailNotificationChannel } from './channels/email-notification.channel';
import { NotificationDelivery } from './entities/notification-delivery.entity';
import { NOTIFICATION_CHANNELS } from './interfaces/notification-channel.interface';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationDelivery])],
  providers: [
    EmailNotificationChannel,
    {
      provide: NOTIFICATION_CHANNELS,
      useFactory: (email: EmailNotificationChannel) => [email],
      inject: [EmailNotificationChannel],
    },
    NotificationsService,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
