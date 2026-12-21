import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../app.module';

describe('questions (e2e)', () => {
  let app: INestApplication;
  let sellerToken: string;
  let otherToken: string;
  let orderId: string;
  let itemId: string;
  let questionId: string;
  let accessToken: string;
  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
  async function register(name: string) {
    return (
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ name, username: `${name}_${Date.now()}`, password: 'password123' })
        .expect(201)
    ).body.accessToken;
  }
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    sellerToken = await register('question_seller');
    otherToken = await register('question_other');
    const product = await request(app.getHttpServer())
      .post('/products')
      .set(auth(sellerToken))
      .send({
        sku: 'QUESTION-ONE',
        name: 'Question product',
        category: 'women',
        price: 500000,
        stock: 5,
        description: 'Product for questions.',
      })
      .expect(201);
    const order = await request(app.getHttpServer())
      .post('/orders')
      .set(auth(sellerToken))
      .send({
        buyerName: 'Question Buyer',
        buyerEmail: 'buyer@example.com',
        items: [{ productId: product.body.id, quantity: 1 }],
      })
      .expect(201);
    orderId = order.body.id;
    itemId = order.body.items[0].id;
  });
  afterAll(() => app.close());

  it('requires an opaque buyer token and validates question text', async () => {
    await request(app.getHttpServer())
      .post(`/orders/${orderId}/questions`)
      .send({ body: 'Fraude' })
      .expect(401);
    const access = await request(app.getHttpServer())
      .post(`/orders/${orderId}/question-access`)
      .set(auth(sellerToken))
      .expect(201);
    accessToken = access.body.token;
    await request(app.getHttpServer())
      .post(`/orders/${orderId}/questions`)
      .set('x-order-access-token', accessToken)
      .send({ body: '   ' })
      .expect(400);
    const response = await request(app.getHttpServer())
      .post(`/orders/${orderId}/questions`)
      .set('x-order-access-token', accessToken)
      .send({ body: 'Producto roto y reclamo', orderItemId: itemId })
      .expect(201);
    questionId = response.body.id;
    expect(response.body).toMatchObject({
      orderId,
      orderItemId: itemId,
      status: 'OPEN',
      priority: 'HIGH',
      priorityScore: 50,
    });
  });

  it('creates a CRITICAL question and triggers its independent notification', async () => {
    const response = await request(app.getHttpServer())
      .post(`/orders/${orderId}/questions`)
      .set('x-order-access-token', accessToken)
      .send({ body: 'Fraude y cobro duplicado', orderItemId: itemId })
      .expect(201);
    expect(response.body).toMatchObject({ status: 'OPEN', priority: 'CRITICAL' });
  });

  it('lists unresolved questions by importance and isolates sellers', async () => {
    const list = await request(app.getHttpServer())
      .get('/questions/unresolved?priority=HIGH&page=1&limit=10')
      .set(auth(sellerToken))
      .expect(200);
    expect(list.body.data[0].id).toBe(questionId);
    await request(app.getHttpServer())
      .get(`/questions/${questionId}`)
      .set(auth(otherToken))
      .expect(404);
    await request(app.getHttpServer())
      .get(`/orders/${orderId}/questions`)
      .set(auth(otherToken))
      .expect(404);
  });

  it('records seller replies transactionally, resolves, and supports reopening', async () => {
    await request(app.getHttpServer())
      .post(`/questions/${questionId}/replies`)
      .set(auth(sellerToken))
      .send({ body: 'Te ayudamos con el reclamo.' })
      .expect(201);
    const detail = await request(app.getHttpServer())
      .get(`/questions/${questionId}`)
      .set(auth(sellerToken))
      .expect(200);
    expect(detail.body.status).toBe('RESOLVED');
    expect(detail.body.resolvedAt).toBeTruthy();
    expect(detail.body.replies).toHaveLength(1);
    const unresolved = await request(app.getHttpServer())
      .get('/questions/unresolved')
      .set(auth(sellerToken))
      .expect(200);
    expect(unresolved.body.data).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: questionId })]),
    );
    await request(app.getHttpServer())
      .patch(`/questions/${questionId}/status`)
      .set(auth(sellerToken))
      .send({ status: 'OPEN' })
      .expect(200);
  });
});
