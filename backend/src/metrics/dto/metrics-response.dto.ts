import { OrderStatus } from '../../orders/enums/order-status.enum';

export type Change = number | null;
export type OverviewMetrics = {
  period: { from: string; to: string };
  revenue: number;
  revenueChange: Change;
  orders: number;
  ordersChange: Change;
  averageTicket: number;
  averageTicketChange: Change;
  statusCounts: Record<OrderStatus, number>;
};
export type TrendPoint = { date: string; revenue: number; orders: number };
export type TopProduct = {
  productId: string;
  name: string;
  sku: string;
  units: number;
  revenue: number;
};
export type QuestionMetrics = {
  pending: number;
  inProgress: number;
  unresolved: number;
  criticalUnresolved: number;
  highUnresolved: number;
  firstResponseHours: number | null;
};
