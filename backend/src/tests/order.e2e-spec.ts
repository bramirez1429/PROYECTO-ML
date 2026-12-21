import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../app.module';

describe('orders (e2e)', () => {
  let app: INestApplication;
  let sellerToken: string;
  let otherToken: string;
  let productOne: string;
  let productTwo: string;
  let orderId: string;
  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
  async function register(prefix: string): Promise<string> {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: prefix, username: `${prefix}_${Date.now()}`, password: 'password123' })
      .expect(201);
    return response.body.accessToken;
  }
  async function createProduct(token: string, sku: string, price: number): Promise<string> {
    const response = await request(app.getHttpServer())
      .post('/products')
      .set(auth(token))
      .send({ sku, name: sku, category: 'women', price, stock: 10, description: 'Test product.' })
      .expect(201);
    return response.body.id;
  }
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    sellerToken = await register('orders_seller');
    otherToken = await register('orders_other');
    productOne = await createProduct(sellerToken, 'ORDER-ONE', 12500);
    productTwo = await createProduct(sellerToken, 'ORDER-TWO', 23000);
  });
  afterAll(() => app.close());
  it('rejects unauthenticated access', () =>
    request(app.getHttpServer()).get('/orders').expect(401));
  it('creates a multi-product order and preserves historic values', async () => {
    const response = await request(app.getHttpServer())
      .post('/orders')
      .set(auth(sellerToken))
      .send({
        buyerName: 'Buyer One',
        buyerEmail: 'buyer@example.com',
        items: [
          { productId: productOne, quantity: 2 },
          { productId: productTwo, quantity: 3 },
        ],
      })
      .expect(201);
    orderId = response.body.id;
    expect(response.body.totalAmount).toBe(94000);
    expect(response.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ unitPrice: 12500, subtotal: 25000 }),
        expect.objectContaining({ unitPrice: 23000, subtotal: 69000 }),
      ]),
    );
  });
  it('lists, filters and paginates seller orders', async () => {
    const response = await request(app.getHttpServer())
      .get('/orders?page=1&limit=1&buyer=buyer')
      .set(auth(sellerToken))
      .expect(200);
    expect(response.body).toMatchObject({
      total: 1,
      page: 1,
      limit: 1,
      totalPages: 1,
      hasNextPage: false,
    });
    expect(response.body.data).toHaveLength(1);
  });
  it('validates status transitions and blocks cross-seller access', async () => {
    await request(app.getHttpServer())
      .patch(`/orders/${orderId}/status`)
      .set(auth(sellerToken))
      .send({ status: 'SHIPPED' })
      .expect(409);
    await request(app.getHttpServer())
      .patch(`/orders/${orderId}/status`)
      .set(auth(sellerToken))
      .send({ status: 'PROCESSING' })
      .expect(200);
    await request(app.getHttpServer()).get(`/orders/${orderId}`).set(auth(otherToken)).expect(404);
  });
  it('rejects a repeated status transition for the same order', async () => {
    const order = await request(app.getHttpServer())
      .post('/orders')
      .set(auth(sellerToken))
      .send({
        buyerName: 'Concurrent Buyer',
        buyerEmail: 'concurrent@example.com',
        items: [{ productId: productOne, quantity: 1 }],
      })
      .expect(201);
    await request(app.getHttpServer())
      .patch(`/orders/${order.body.id}/status`)
      .set(auth(sellerToken))
      .send({ status: 'PROCESSING' })
      .expect(200);
    await request(app.getHttpServer())
      .patch(`/orders/${order.body.id}/status`)
      .set(auth(sellerToken))
      .send({ status: 'PROCESSING' })
      .expect(409);
  });
  it('rejects another seller product and rolls back partial orders', async () => {
    const otherProduct = await createProduct(otherToken, 'OTHER-ONLY', 15000);
    await request(app.getHttpServer())
      .post('/orders')
      .set(auth(sellerToken))
      .send({
        buyerName: 'Invalid',
        buyerEmail: 'invalid@example.com',
        items: [
          { productId: productOne, quantity: 1 },
          { productId: otherProduct, quantity: 1 },
        ],
      })
      .expect(404);
    const response = await request(app.getHttpServer())
      .get('/orders?buyer=invalid')
      .set(auth(sellerToken))
      .expect(200);
    expect(response.body.total).toBe(0);
  });
});
