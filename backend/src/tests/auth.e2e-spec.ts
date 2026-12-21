import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import request from 'supertest';
import { AppModule } from '../app.module';
import { User } from '../users/user.entity';

describe('authentication (e2e)', () => {
  let app: INestApplication;
  let users: Repository<User>;
  const username = `test_${Date.now()}`;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
    users = app.get<Repository<User>>(getRepositoryToken(User));
  });

  afterAll(async () => {
    await users.delete({ username });
    await app.close();
  });

  it('registers, logs in and retrieves the authenticated user', async () => {
    const register = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Test User', username: username.toUpperCase(), password: 'password123' })
      .expect(201);

    expect(register.body.user.username).toBe(username);
    expect(register.body.user.passwordHash).toBeUndefined();
    expect(register.body.accessToken).toBeTruthy();

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username, password: 'password123' })
      .expect(200);

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200)
      .expect(({ body }) => expect(body.username).toBe(username));

    await request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('validates fields and rejects duplicate concurrent registrations', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: '', username: 'x', password: 'short' })
      .expect(400);
    const duplicate = `duplicate_${Date.now()}`;
    const responses = await Promise.all(
      [1, 2].map(() =>
        request(app.getHttpServer())
          .post('/auth/register')
          .send({ name: 'Duplicate', username: duplicate, password: 'password123' }),
      ),
    );
    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    await users.delete({ username: duplicate });
  });
});
