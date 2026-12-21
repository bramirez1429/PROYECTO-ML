import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, EntityManager, Repository } from 'typeorm';
import { FilterOrdersDto } from './dto/filter-orders.dto';
import { Order } from './entities/order.entity';

@Injectable()
export class OrdersRepository {
  constructor(@InjectRepository(Order) private readonly orders: Repository<Order>) {}

  async list(sellerId: string, filters: FilterOrdersDto) {
    const query = this.orders
      .createQueryBuilder('order')
      .where('order.sellerId = :sellerId', { sellerId });
    if (filters.status) query.andWhere('order.status = :status', { status: filters.status });
    if (filters.orderNumber)
      query.andWhere('LOWER(order.orderNumber) LIKE :orderNumber', {
        orderNumber: `%${filters.orderNumber.toLowerCase()}%`,
      });
    const buyer = filters.buyer?.trim().toLowerCase();
    if (buyer)
      query.andWhere(
        new Brackets((where) =>
          where
            .where('LOWER(order.buyerName) LIKE :buyer', { buyer: `%${buyer}%` })
            .orWhere('LOWER(order.buyerEmail) LIKE :buyer', { buyer: `%${buyer}%` }),
        ),
      );
    if (filters.dateFrom)
      query.andWhere('order.createdAt >= :dateFrom', { dateFrom: new Date(filters.dateFrom) });
    if (filters.dateTo)
      query.andWhere('order.createdAt <= :dateTo', {
        dateTo: new Date(`${filters.dateTo}T23:59:59.999Z`),
      });
    query
      .orderBy('order.createdAt', 'DESC')
      .addOrderBy('order.id', 'ASC')
      .skip((filters.page - 1) * filters.limit)
      .take(filters.limit);
    return query.getManyAndCount();
  }

  findDetail(sellerId: string, id: string): Promise<Order | null> {
    return this.orders.findOne({ where: { id, sellerId }, relations: { items: true } });
  }

  async updateStatus(
    manager: EntityManager,
    sellerId: string,
    id: string,
    version: number,
    status: string,
  ): Promise<boolean> {
    const result = await manager
      .createQueryBuilder()
      .update(Order)
      .set({ status, version: () => 'version + 1' })
      .where('id = :id AND sellerId = :sellerId AND version = :version', { id, sellerId, version })
      .execute();
    return result.affected === 1;
  }
}
