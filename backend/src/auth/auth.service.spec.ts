import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const usersService = {
    findByUsername: jest.fn(),
    create: jest.fn(),
    normalizeUsername: jest.fn((value: string) => value.toLowerCase()),
  };
  const jwtService = { signAsync: jest.fn().mockResolvedValue('token') };
  let service: AuthService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('rejects duplicate registrations', async () => {
    usersService.findByUsername.mockResolvedValue({ id: 'existing' });
    await expect(
      service.register({ name: 'User', username: 'user', password: 'password123' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects invalid credentials', async () => {
    usersService.findByUsername.mockResolvedValue(null);
    await expect(
      service.login({ username: 'user', password: 'password123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('registers a user with a password hash', async () => {
    usersService.findByUsername.mockResolvedValue(null);
    usersService.create.mockImplementation(
      async (name: string, username: string, passwordHash: string) => ({
        id: 'user-id',
        name,
        username,
        passwordHash,
        createdAt: new Date('2026-01-01'),
      }),
    );

    const result = await service.register({
      name: 'User',
      username: 'User_Name',
      password: 'password123',
    });
    expect(await bcrypt.compare('password123', usersService.create.mock.calls[0][2])).toBe(true);
    expect(jwtService.signAsync).toHaveBeenCalledWith({ sub: 'user-id', username: 'user_name' });
    expect(result).toEqual(expect.objectContaining({ accessToken: 'token' }));
  });
});
