import { ConflictException, Injectable } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { ProductsRepository } from './products.repository';

@Injectable()
export class ProductsService {
  constructor(private readonly products: ProductsRepository) {}
  async list(sellerId: string, filters: ListProductsDto) {
    const [items, total] = await this.products.list(sellerId, filters);
    return {
      items,
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
    };
  }
  async create(sellerId: string, dto: CreateProductDto) {
    try {
      return await this.products.create(sellerId, dto);
    } catch (error) {
      if (error instanceof QueryFailedError) throw new ConflictException('El SKU ya existe.');
      throw error;
    }
  }
}
