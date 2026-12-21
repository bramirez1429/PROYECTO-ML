import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../app.module';

describe('products (e2e)', () => {
  let app: INestApplication;
  let sellerToken: string;
  let otherToken: string;
  const product = {
    sku: 'TEST-001',
    name: 'Remera de prueba',
    category: 'women',
    price: 20000,
    stock: 2,
    description: 'Producto para pruebas.',
  };
  async function register(username: string) {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: username, username, password: 'password123' })
      .expect(201);
    return response.body.accessToken;
  }
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    sellerToken = await register(`seller_${Date.now()}`);
    otherToken = await register(`other_${Date.now()}`);
  });
  afterAll(() => app.close());
  it('rejects unauthenticated access', () =>
    request(app.getHttpServer()).get('/products').expect(401));
  it('creates, searches, filters and paginates seller products', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send(product)
      .expect(201);
    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ ...product, sku: 'TEST-002', name: 'Vestido noche', category: 'dresses' })
      .expect(201);
    const search = await request(app.getHttpServer())
      .get('/products?search=test-001&category=women&page=1&limit=1')
      .set('Authorization', `Bearer ${sellerToken}`)
      .expect(200);
    expect(search.body.total).toBe(1);
    expect(search.body.items[0].sku).toBe('TEST-001');
    expect(search.body.page).toBe(1);
    await request(app.getHttpServer())
      .get('/products?page=0')
      .set('Authorization', `Bearer ${sellerToken}`)
      .expect(400);
  });
  it('isolates products by seller', async () => {
    const response = await request(app.getHttpServer())
      .get('/products?search=TEST-001')
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(200);
    expect(response.body).toMatchObject({ total: 0, items: [] });
  });
});
