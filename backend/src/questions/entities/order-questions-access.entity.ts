import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Order } from '../../orders/entities/order.entity';

@Entity('order_question_access')
@Index(['orderId', 'expiresAt'])
export class OrderQuestionAccess {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() orderId!: string;
  @ManyToOne(() => Order, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'orderId' }) order!: Order;
  @Column({ unique: true, select: false }) tokenHash!: string;
  @Column({ type: 'datetime' }) expiresAt!: Date;
  @CreateDateColumn() createdAt!: Date;
}
