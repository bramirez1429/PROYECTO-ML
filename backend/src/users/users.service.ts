import { Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  findByUsername(username: string, includePassword = false): Promise<User | null> {
    return this.usersRepository.findByUsername(this.normalizeUsername(username), includePassword);
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  create(name: string, username: string, passwordHash: string): Promise<User> {
    return this.usersRepository.create(name.trim(), this.normalizeUsername(username), passwordHash);
  }

  toPublicUser(user: User): {
    id: string;
    name: string | null;
    username: string | null;
    createdAt: Date;
  } {
    return { id: user.id, name: user.name, username: user.username, createdAt: user.createdAt };
  }

  normalizeUsername(username: string): string {
    return username.trim().toLowerCase();
  }
}
