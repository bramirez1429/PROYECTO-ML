import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class MetricsRepository {
  constructor(private readonly source: DataSource) {}
  sales(sellerId: string, from: Date, to: Date) {
    return this.source.query(
      `SELECT COUNT(*) orders, COALESCE(SUM(totalAmount),0) revenue FROM orders WHERE sellerId=? AND status != 'CANCELLED' AND createdAt >= ? AND createdAt < ?`,
      [sellerId, from.toISOString(), to.toISOString()],
    );
  }
  statuses(sellerId: string) {
    return this.source.query(
      `SELECT status, COUNT(*) total FROM orders WHERE sellerId=? GROUP BY status`,
      [sellerId],
    );
  }
  trends(sellerId: string, from: Date, to: Date) {
    return this.source.query(
      `SELECT substr(createdAt,1,10) date, COALESCE(SUM(totalAmount),0) revenue, COUNT(*) orders FROM orders WHERE sellerId=? AND status != 'CANCELLED' AND createdAt >= ? AND createdAt < ? GROUP BY substr(createdAt,1,10)`,
      [sellerId, from.toISOString(), to.toISOString()],
    );
  }
  topProducts(sellerId: string, from: Date, to: Date) {
    return this.source.query(
      `SELECT i.productId productId, i.productName name, i.sku sku, SUM(i.quantity) units, SUM(i.subtotal) revenue FROM order_items i JOIN orders o ON o.id=i.orderId WHERE o.sellerId=? AND o.status != 'CANCELLED' AND o.createdAt >= ? AND o.createdAt < ? GROUP BY i.productId, i.productName, i.sku ORDER BY units DESC, revenue DESC LIMIT 5`,
      [sellerId, from.toISOString(), to.toISOString()],
    );
  }
  questions(sellerId: string, from: Date) {
    return this.source.query(
      `SELECT
    SUM(CASE WHEN q.status='OPEN' THEN 1 ELSE 0 END) pending,
    SUM(CASE WHEN q.status='IN_PROGRESS' THEN 1 ELSE 0 END) inProgress,
    SUM(CASE WHEN q.status != 'RESOLVED' THEN 1 ELSE 0 END) unresolved,
    SUM(CASE WHEN q.status != 'RESOLVED' AND q.priority='CRITICAL' THEN 1 ELSE 0 END) criticalUnresolved,
    SUM(CASE WHEN q.status != 'RESOLVED' AND q.priority='HIGH' THEN 1 ELSE 0 END) highUnresolved,
    AVG((julianday(reply.firstReplyAt)-julianday(q.createdAt))*24) firstResponseHours
    FROM questions q
    JOIN orders o ON o.id=q.orderId
    LEFT JOIN (
      SELECT questionId, MIN(createdAt) firstReplyAt FROM question_replies GROUP BY questionId
    ) reply ON reply.questionId=q.id
    WHERE o.sellerId=? AND (q.resolvedAt IS NULL OR q.resolvedAt >= ?)`,
      [sellerId, from.toISOString()],
    );
  }
}
