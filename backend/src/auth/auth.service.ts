import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { QueryFailedError } from 'typeorm';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UsersService } from '../users/users.service.ts';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: CreateUserDto) {
    const username = this.usersService.normalizeUsername(dto.username);
    const existingUser = await this.usersService.findByUsername(username);
    if (existingUser) {
      throw new ConflictException('This username is already taken.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    try {
      const user = await this.usersService.create(dto.name, username, passwordHash);
      return this.createAuthResponse(user.id, user.name, user.username, user.createdAt);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        throw new ConflictException('This username is already taken.');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByUsername(dto.username, true);
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid username or password.');
    }

    return this.createAuthResponse(user.id, user.name, user.username, user.createdAt);
  }

  private async createAuthResponse(id: string, name: string | null, username: string | null, createdAt: Date) {
    const accessToken = await this.jwtService.signAsync({ sub: id, username });
    return { accessToken, user: { id, name, username, createdAt } };
  }
}
