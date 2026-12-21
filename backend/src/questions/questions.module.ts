import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderQuestionAccess } from './entities/order-question-access.entity';
import { QuestionReply } from './entities/question-reply.entity';
import { Question } from './entities/question.entity';
import { QuestionsController } from './questions.controller';
import { QuestionsRepository } from './questions.repository';
import { QuestionsService } from './questions.service';
import { QuestionPriorityService } from './services/question-priority.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([Question, QuestionReply, OrderQuestionAccess, Order, OrderItem]),
    AuthModule,
    NotificationsModule,
  ],
  controllers: [QuestionsController],
  providers: [QuestionsService, QuestionsRepository, QuestionPriorityService],
})
export class QuestionsModule {}
