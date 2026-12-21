import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AppService implements OnModuleInit {
  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit(): Promise<void> {
    const users = await this.dataSource.query('SELECT id, email FROM users WHERE username IS NULL');
    for (const user of users) {
      const base =
        String(user.email ?? `user_${user.id}`)
          .split('@')[0]
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, '_')
          .slice(0, 24) || 'user';
      const username = `${base}_${String(user.id).replace(/-/g, '').slice(0, 6)}`;
      await this.dataSource.query(
        'UPDATE users SET username = ?, name = COALESCE(name, ?) WHERE id = ?',
        [username, base, user.id],
      );
    }
    await this.dataSource.query(
      'CREATE UNIQUE INDEX IF NOT EXISTS IDX_users_username ON users (username)',
    );
  }

  getHello(): string {
    return 'Hello World';
  }
}
