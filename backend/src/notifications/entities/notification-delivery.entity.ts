import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { QuestionPriority } from '../../questions/enums/question-priority.enum';

@Entity('notification_deliveries')
@Index(['questionId', 'priority', 'channel'], { unique: true })
export class NotificationDelivery {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() questionId!: string;
  @Column({ type: 'varchar', length: 16 }) priority!: QuestionPriority;
  @Column({ length: 40 }) channel!: string;
  @Column({ default: false }) delivered!: boolean;
  @Column({ type: 'text', nullable: true }) lastError!: string | null;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
