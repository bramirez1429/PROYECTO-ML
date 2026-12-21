import { OrderStatus, canTransition } from './enums/order-status.enum';

describe('OrdersService status rules', () => {
  it('allows only configured state transitions', () => {
    expect(canTransition(OrderStatus.PENDING, OrderStatus.PROCESSING)).toBe(true);
    expect(canTransition(OrderStatus.PROCESSING, OrderStatus.CANCELLED)).toBe(true);
    expect(canTransition(OrderStatus.SHIPPED, OrderStatus.DELIVERED)).toBe(true);
    expect(canTransition(OrderStatus.PENDING, OrderStatus.SHIPPED)).toBe(false);
    expect(canTransition(OrderStatus.DELIVERED, OrderStatus.CANCELLED)).toBe(false);
    expect(canTransition(OrderStatus.CANCELLED, OrderStatus.PROCESSING)).toBe(false);
  });
});
