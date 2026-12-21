import { QuestionPriority } from '../../questions/enums/question-priority.enum';

export class NotificationPayloadDto {
  sellerId!: string;
  recipient!: string;
  orderNumber!: string;
  questionId!: string;
  priority!: QuestionPriority.HIGH | QuestionPriority.CRITICAL;
  timestamp!: Date;
}
