import { rm } from 'fs/promises';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { NotificationDelivery } from '../../notifications/entities/notification-delivery.entity';
import { NotificationsService } from '../../notifications/notifications.service';
import { QuestionReply } from '../../questions/entities/question-reply.entity';
import { QuestionPriority } from '../../questions/enums/question-priority.enum';
import {
  createPerformanceApp,
  auth,
  benchmark,
  order,
  product,
  register,
} from './performance.helpers';

describe('performance workloads', () => {
  let app: Awaited<ReturnType<typeof createPerformanceApp>>;
  let token: string;
  let productId: string;
  let orderId: string;
  let accessToken: string;

  beforeAll(async () => {
    app = await createPerformanceApp();
    token = await register(app, 'performance_seller');
    productId = await product(app, token, 'PERFORMANCE-001');
    const orders = [];
    for (let index = 0; index < 16; index += 1) {
      orders.push(await order(app, token, productId, index));
    }
    orderId = orders[0].body.id;
    accessToken = (
      await request(app.getHttpServer())
        .post(`/orders/${orderId}/question-access`)
        .set(auth(token))
        .expect(201)
    ).body.token;
    await Promise.all(
      ['Consulta de entrega', 'Reclamo por demora', 'Fraude y cobro duplicado'].map((body) =>
        request(app.getHttpServer())
          .post(`/orders/${orderId}/questions`)
          .set('x-order-access-token', accessToken)
          .send({ body })
          .expect(201),
      ),
    );
  });

  afterAll(async () => {
    await app.close();
    await rm(process.env.PERFORMANCE_DATABASE_DIRECTORY!, { recursive: true, force: true });
  });

  it('measures authenticated list and metrics workloads with bounded latency', async () => {
    const endpoints = [
      '/products?limit=10&page=1',
      '/orders?limit=10&page=1',
      '/questions?limit=10&page=1',
      '/metrics/overview',
    ];
    await Promise.all(
      endpoints.map((endpoint) =>
        request(app.getHttpServer()).get(endpoint).set(auth(token)).expect(200),
      ),
    );
    const results = await Promise.all(
      endpoints.map((endpoint) => benchmark(app, endpoint, token)),
    );
    console.table(results);
    for (const result of results) {
      expect(result.errors).toBe(0);
      expect(result.bytes).toBeGreaterThan(0);
      expect(result.rps).toBeGreaterThan(0);
      expect(result.p95Ms).toBeLessThan(5000);
    }
  });

  it('isolates metric cache entries by seller', async () => {
    const otherToken = await register(app, 'performance_other');
    const otherProduct = await product(app, otherToken, 'PERFORMANCE-OTHER');
    await order(app, otherToken, otherProduct, 99);
    const [seller, other] = await Promise.all([
      request(app.getHttpServer()).get('/metrics/overview').set(auth(token)).expect(200),
      request(app.getHttpServer()).get('/metrics/overview').set(auth(otherToken)).expect(200),
    ]);
    expect(seller.body.orders).toBe(16);
    expect(other.body.orders).toBe(1);
  });

  it('preserves consistent write conflicts, replies, and notification delivery', async () => {
    const concurrentOrder = await order(app, token, productId, 100);
    await request(app.getHttpServer())
      .patch(`/orders/${concurrentOrder.body.id}/status`)
      .set(auth(token))
      .send({ status: 'PROCESSING' })
      .expect(200);
    await request(app.getHttpServer())
      .patch(`/orders/${concurrentOrder.body.id}/status`)
      .set(auth(token))
      .send({ status: 'PROCESSING' })
      .expect(409);

    const question = await request(app.getHttpServer())
      .post(`/orders/${orderId}/questions`)
      .set('x-order-access-token', accessToken)
      .send({ body: 'Necesito una respuesta urgente' })
      .expect(201);
    for (const body of ['Primera respuesta', 'Segunda respuesta']) {
      await request(app.getHttpServer())
        .post(`/questions/${question.body.id}/replies`)
        .set(auth(token))
        .send({ body })
        .expect(201);
    }
    expect(
      await app
        .get(DataSource)
        .getRepository(QuestionReply)
        .countBy({ questionId: question.body.id }),
    ).toBe(2);

    const notifications = app.get(NotificationsService);
    const payload = {
      sellerId: 'performance_seller',
      recipient: 'performance_seller@example.com',
      orderNumber: 'PERFORMANCE',
      questionId: question.body.id,
      priority: QuestionPriority.CRITICAL as QuestionPriority.CRITICAL,
      timestamp: new Date(),
    };
    await Promise.all(Array.from({ length: 6 }, () => notifications.notifyPriority(payload)));
    expect(
      await app
        .get(DataSource)
        .getRepository(NotificationDelivery)
        .countBy({ questionId: question.body.id, priority: QuestionPriority.CRITICAL }),
    ).toBe(1);
  });
});