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
  VersionColumn,
} from 'typeorm';
import { User } from '../../users/user.entity';
import { OrderStatus } from '../enums/order-status.enum';
import { OrderItem } from './order-item.entity';

@Entity('orders')
@Index(['sellerId', 'createdAt'])
@Index(['sellerId', 'status', 'createdAt'])
export class Order {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ unique: true, length: 32 }) orderNumber!: string;
  @Column() sellerId!: string;
  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sellerId' })
  seller!: User;
  @Column({ length: 120 }) buyerName!: string;
  @Column({ length: 254 }) buyerEmail!: string;
  @Column({ type: 'varchar', length: 16, default: OrderStatus.PENDING }) status!: OrderStatus;
  @Column('integer') totalAmount!: number;
  @Column({ length: 3, default: 'ARS' }) currency!: string;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
  @VersionColumn() version!: number;
  @OneToMany(() => OrderItem, (item) => item.order) items!: OrderItem[];
}
