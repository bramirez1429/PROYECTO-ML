import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('products')
@Index(['sellerId', 'sku'], { unique: true })
@Index(['sellerId', 'category', 'createdAt'])
@Index(['sellerId', 'name'])
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  sellerId!: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  sku!: string;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', nullable: true })
  category!: string;

  @Column('integer', { nullable: true })
  price!: number;

  @Column('integer')
  stock!: number;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  description!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
