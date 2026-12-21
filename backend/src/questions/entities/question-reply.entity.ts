import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/user.entity';
import { Question } from '../enums/question.entity';

@Entity('question_replies')
@Index(['questionId', 'createdAt'])
export class QuestionReply {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() questionId!: string;
  @ManyToOne(() => Question, (question) => question.replies, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'questionId' })
  question!: Question;
  @Column() sellerId!: string;
  @ManyToOne(() => User, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'sellerId' }) seller!: User;
  @Column({ length: 2000 }) body!: string;
  @CreateDateColumn() createdAt!: Date;
}
