import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, In } from 'typeorm';
import { Product } from '../products/product.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { FilterOrdersDto } from './dto/filter-orders.dto';
import { OrderStatus, canTransition } from './enums/order-status.enum';
import { OrderItem } from './entities/order-item.entity';
import { Order } from './entities/order.entity';
import { OrdersRepository } from './orders.repository';
import { MetricsService } from '../metrics/metrics.service';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly orders: OrdersRepository,
    private readonly metrics: MetricsService,
  ) {}

  async list(sellerId: string, filters: FilterOrdersDto) {
    const startedAt = Date.now();
    const [data, total] = await this.orders.list(sellerId, filters);
    this.logger.debug({
      operation: 'orders.list',
      durationMs: Date.now() - startedAt,
      count: data.length,
    });
    return {
      data,
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
      hasNextPage: filters.page * filters.limit < total,
    };
  }

  async detail(sellerId: string, id: string): Promise<Order> {
    const order = await this.orders.findDetail(sellerId, id);
    if (!order) throw new NotFoundException('No se encontró el pedido.');
    return order;
  }

  async create(sellerId: string, dto: CreateOrderDto): Promise<Order> {
    const startedAt = Date.now();
    try {
      const order = await this.dataSource.transaction(async (manager) => {
        const quantities = new Map<string, number>();
        dto.items.forEach((item) =>
          quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity),
        );
        const products = await manager
          .getRepository(Product)
          .find({ where: { id: In([...quantities.keys()]), sellerId } });
        if (products.length !== quantities.size)
          throw new NotFoundException('No se encontraron uno o más productos.');
        const items = products.map((product) => {
          const quantity = quantities.get(product.id)!;
          const unitPrice = product.price ?? 0;
          return {
            productId: product.id,
            productName: product.name,
            sku: product.sku ?? '',
            quantity,
            unitPrice,
            subtotal: unitPrice * quantity,
          };
        });
        const totalAmount = items.reduce((total, item) => total + item.subtotal, 0);
        const created = await manager.getRepository(Order).save({
          orderNumber: this.orderNumber(),
          sellerId,
          buyerName: dto.buyerName.trim(),
          buyerEmail: dto.buyerEmail.trim().toLowerCase(),
          status: OrderStatus.PENDING,
          totalAmount,
          currency: 'ARS',
        });
        await manager
          .getRepository(OrderItem)
          .insert(items.map((item) => ({ ...item, orderId: created.id })));
        return manager
          .getRepository(Order)
          .findOneOrFail({ where: { id: created.id }, relations: { items: true } });
      });
      this.logger.debug({
        operation: 'orders.create',
        durationMs: Date.now() - startedAt,
        itemCount: order.items.length,
      });
      this.metrics.invalidateSeller(sellerId);
      return order;
    } catch (error) {
      this.logger.error({
        operation: 'orders.create',
        durationMs: Date.now() - startedAt,
        failed: true,
      });
      throw error;
    }
  }

  async updateStatus(sellerId: string, id: string, nextStatus: OrderStatus): Promise<Order> {
    const updated = await this.dataSource.transaction(async (manager) => {
      const order = await manager.getRepository(Order).findOneBy({ id, sellerId });
      if (!order) throw new NotFoundException('No se encontró el pedido.');
      if (!canTransition(order.status, nextStatus))
        throw new ConflictException('La transición de estado del pedido no es válida.');
      if (!(await this.orders.updateStatus(manager, sellerId, id, order.version, nextStatus)))
        throw new ConflictException('El pedido fue modificado por otra operación.');
      return this.detail(sellerId, id);
    });
    this.metrics.invalidateSeller(sellerId);
    return updated;
  }

  private orderNumber(): string {
    return `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  }
}
