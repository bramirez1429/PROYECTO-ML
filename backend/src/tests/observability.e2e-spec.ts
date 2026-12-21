import { INestApplication, ValidationPipe, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../app.module';

describe('observability (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
  });
  afterAll(() => app.close());

  it('propagates an opaque request identifier on an existing HTTP route', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Observability Seller',
        username: `observability_${Date.now()}`,
        password: 'password123',
      })
      .expect(201);
    expect(response.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it('logs the exception status and timing as structured JSON', async () => {
    const entries: string[] = [];
    const spy = jest.spyOn(Logger.prototype, 'error').mockImplementation((message: unknown) => {
      entries.push(String(message));
    });
    try {
      await request(app.getHttpServer()).post('/auth/login').send({ username: 'x' }).expect(400);
      const entry = entries
        .map((message) => {
          try {
            return JSON.parse(message) as Record<string, unknown>;
          } catch {
            return null;
          }
        })
        .find((message) => message?.route === '/auth/login');
      expect(entry).toEqual(
        expect.objectContaining({
          method: 'POST',
          route: '/auth/login',
          statusCode: 400,
          severity: 'error',
          requestId: expect.any(String),
          durationMs: expect.any(Number),
        }),
      );
    } finally {
      spy.mockRestore();
    }
  });
});
