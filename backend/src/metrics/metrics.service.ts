import { Injectable } from '@nestjs/common';
import { OrderStatus } from '../orders/enums/order-status.enum';
import { MetricsRepository } from './metrics.repository';
import {
  OverviewMetrics,
  QuestionMetrics,
  TopProduct,
  TrendPoint,
} from './dto/metrics-response.dto';

type CacheItem<T> = { value: T; expires: number };
@Injectable()
export class MetricsService {
  private readonly cache = new Map<string, CacheItem<unknown>>();
  private readonly inflight = new Map<string, Promise<unknown>>();
  private readonly cacheTtlMs = positiveInteger(process.env.METRICS_CACHE_TTL_MS, 300_000);
  private readonly maxCacheEntries = positiveInteger(process.env.METRICS_CACHE_MAX_ENTRIES, 100);
  constructor(private readonly repository: MetricsRepository) {}
  invalidateSeller(sellerId: string): void {
    for (const key of this.cache.keys()) {
      if (key.includes(`:${sellerId}:`)) this.cache.delete(key);
    }
  }

  async overview(sellerId: string): Promise<OverviewMetrics> {
    const { from, to, previousFrom, previousTo } = weekRange();
    return this.cached(`overview:${sellerId}:${from.toISOString()}`, async () => {
      const [current, previous, statuses] = await Promise.all([
        this.repository.sales(sellerId, from, to),
        this.repository.sales(sellerId, previousFrom, previousTo),
        this.repository.statuses(sellerId),
      ]);
      const now = current[0] ?? {};
      const before = previous[0] ?? {};
      const orders = number(now.orders);
      const revenue = number(now.revenue);
      const previousOrders = number(before.orders);
      const previousRevenue = number(before.revenue);
      const ticket = orders ? revenue / orders : 0;
      const previousTicket = previousOrders ? previousRevenue / previousOrders : 0;
      const statusCounts = Object.values(OrderStatus).reduce(
        (all, status) => ({
          ...all,
          [status]: number(statuses.find((row: any) => row.status === status)?.total),
        }),
        {} as Record<OrderStatus, number>,
      );
      return {
        period: { from: from.toISOString(), to: to.toISOString() },
        revenue,
        revenueChange: change(revenue, previousRevenue),
        orders,
        ordersChange: change(orders, previousOrders),
        averageTicket: ticket,
        averageTicketChange: change(ticket, previousTicket),
        statusCounts,
      };
    });
  }

  async trends(sellerId: string): Promise<TrendPoint[]> {
    const to = endOfToday();
    const from = addDays(to, -29);
    return this.cached(`trends:${sellerId}:${from.toISOString()}`, async () => {
      const rows = await this.repository.trends(sellerId, from, addDays(to, 1));
      const values = new Map<string, { revenue: unknown; orders: unknown }>(
        rows.map((row: any) => [row.date, row]),
      );
      return Array.from({ length: 30 }, (_, index) => {
        const date = addDays(from, index).toISOString().slice(0, 10);
        const row = values.get(date);
        return { date, revenue: number(row?.revenue), orders: number(row?.orders) };
      });
    });
  }

  async topProducts(sellerId: string): Promise<TopProduct[]> {
    const to = endOfToday();
    const from = addDays(to, -29);
    return this.cached(`products:${sellerId}:${from.toISOString()}`, async () =>
      (await this.repository.topProducts(sellerId, from, addDays(to, 1))).map((row: any) => ({
        ...row,
        units: number(row.units),
        revenue: number(row.revenue),
      })),
    );
  }

  async questions(sellerId: string): Promise<QuestionMetrics> {
    const row = (await this.repository.questions(sellerId, addDays(endOfToday(), -30)))[0] ?? {};
    return {
      pending: number(row.pending),
      inProgress: number(row.inProgress),
      unresolved: number(row.unresolved),
      criticalUnresolved: number(row.criticalUnresolved),
      highUnresolved: number(row.highUnresolved),
      firstResponseHours:
        row.firstResponseHours === null || row.firstResponseHours === undefined
          ? null
          : Number(row.firstResponseHours),
    };
  }

  private async cached<T>(key: string, action: () => Promise<T>): Promise<T> {
    const item = this.cache.get(key);
    if (item && item.expires > Date.now()) return item.value as T;
    const pending = this.inflight.get(key);
    if (pending) return pending as Promise<T>;
    const loading = action().then((value) => {
      while (this.cache.size >= this.maxCacheEntries)
        this.cache.delete(this.cache.keys().next().value!);
      this.cache.set(key, { value, expires: Date.now() + this.cacheTtlMs });
      return value;
    });
    this.inflight.set(key, loading);
    try {
      return await loading;
    } finally {
      this.inflight.delete(key);
    }
  }
}

function positiveInteger(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function number(value: unknown) {
  return Number(value ?? 0);
}

function change(current: number, previous: number): number | null {
  return previous === 0 ? (current === 0 ? 0 : null) : ((current - previous) / previous) * 100;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function endOfToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function weekRange() {
  const today = endOfToday();
  const mondayOffset = (today.getUTCDay() + 6) % 7;
  const from = addDays(today, -mondayOffset);
  const to = addDays(today, 1);
  const span = Math.round((to.getTime() - from.getTime()) / 86_400_000);
  return { from, to, previousFrom: addDays(from, -7), previousTo: addDays(from, -7 + span) };
}
