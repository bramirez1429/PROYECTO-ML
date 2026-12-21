import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../app.module';

export type BenchmarkResult = {
  endpoint: string;
  requests: number;
  averageMs: number;
  p95Ms: number;
  rps: number;
  errors: number;
  bytes: number;
};

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function createPerformanceApp(): Promise<INestApplication> {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = module.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  await app.init();
  return app;
}

export async function register(app: INestApplication, username: string): Promise<string> {
  const response = await request(app.getHttpServer())
    .post('/auth/register')
    .send({ name: username, username, password: 'password123' })
    .expect(201);
  return response.body.accessToken;
}

export async function product(app: INestApplication, token: string, sku: string): Promise<string> {
  const response = await request(app.getHttpServer())
    .post('/products')
    .set(auth(token))
    .send({
      sku,
      name: sku,
      category: 'women',
      price: 12500,
      stock: 1000,
      description: 'Synthetic test product.',
    })
    .expect(201);
  return response.body.id;
}

export async function order(app: INestApplication, token: string, productId: string, index: number) {
  return request(app.getHttpServer())
    .post('/orders')
    .set(auth(token))
    .send({
      buyerName: `Buyer ${index}`,
      buyerEmail: `buyer-${index}@example.com`,
      items: [{ productId, quantity: (index % 3) + 1 }],
    })
    .expect(201);
}

export async function benchmark(
  app: INestApplication,
  endpoint: string,
  token: string,
  requests = 20,
  concurrency = 4,
): Promise<BenchmarkResult> {
  const durations: number[] = [];
  let errors = 0;
  let bytes = 0;
  const startedAt = performance.now();
  for (let offset = 0; offset < requests; offset += concurrency) {
    await Promise.all(
      Array.from({ length: Math.min(concurrency, requests - offset) }, async () => {
        const started = performance.now();
        const response = await request(app.getHttpServer()).get(endpoint).set(auth(token));
        durations.push(performance.now() - started);
        bytes += Number(
          response.headers['content-length'] ?? Buffer.byteLength(JSON.stringify(response.body)),
        );
        if (response.status !== 200) errors += 1;
      }),
    );
  }
  durations.sort((left, right) => left - right);
  const elapsedMs = performance.now() - startedAt;
  return {
    endpoint,
    requests,
    averageMs: Number((durations.reduce((sum, value) => sum + value, 0) / requests).toFixed(2)),
    p95Ms: Number((durations[Math.ceil(requests * 0.95) - 1] ?? 0).toFixed(2)),
    rps: Number(((requests * 1000) / elapsedMs).toFixed(2)),
    errors,
    bytes,
  };
}