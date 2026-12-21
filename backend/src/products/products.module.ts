import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { User } from '../users/user.entity';
import { ProductsController } from './products.controller';
import { Product } from './product.entity';
import { ProductsRepository } from './products.repository';
import { ProductsSeed } from './products.seed';
import { ProductsService } from './products.service';

@Module({
  imports: [TypeOrmModule.forFeature([Product, User]), AuthModule],
  controllers: [ProductsController],
  providers: [ProductsRepository, ProductsService, ProductsSeed],
})
export class ProductsModule {}
