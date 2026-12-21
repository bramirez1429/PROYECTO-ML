import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  findByUsername(username: string, includePassword = false): Promise<User | null> {
    const query = this.repository
      .createQueryBuilder('user')
      .where('user.username = :username', { username });

    if (includePassword) {
      query.addSelect('user.passwordHash');
    }

    return query.getOne();
  }

  findById(id: string): Promise<User | null> {
    return this.repository.findOneBy({ id });
  }

  create(name: string, username: string, passwordHash: string): Promise<User> {
    return this.repository.save(
      this.repository.create({ name, username, passwordHash }),
    );
  }
}
