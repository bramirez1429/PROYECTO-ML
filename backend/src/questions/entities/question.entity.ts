import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrderItem } from '../../orders/entities/order-item.entity';
import { Order } from '../../orders/entities/order.entity';
import { QuestionPriority } from '../enums/question-priority.enum';
import { QuestionStatus } from '../enums/question-status.enum';
import { QuestionReply } from '../entities/question-reply.entity';

@Entity('questions')
@Index(['orderId', 'createdAt'])
@Index(['status', 'priorityScore', 'createdAt'])
@Index(['priority', 'createdAt'])
export class Question {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() orderId!: string;
  @ManyToOne(() => Order, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'orderId' }) order!: Order;
  @Column({ nullable: true }) orderItemId!: string | null;
  @ManyToOne(() => OrderItem, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'orderItemId' })
  orderItem!: OrderItem | null;
  @Column({ length: 2000 }) body!: string;
  @Column({ type: 'varchar', length: 16, default: QuestionStatus.OPEN }) status!: QuestionStatus;
  @Column({ type: 'varchar', length: 16, default: QuestionPriority.LOW })
  priority!: QuestionPriority;
  @Column('integer', { default: 0 }) priorityScore!: number;
  @Column({ type: 'varchar', length: 16, nullable: true })
  notifiedPriority!: QuestionPriority | null;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
  @Column({ type: 'datetime', nullable: true }) resolvedAt!: Date | null;
  @OneToMany(() => QuestionReply, (reply) => reply.question) replies!: QuestionReply[];
}
