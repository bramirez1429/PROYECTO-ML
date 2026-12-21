import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { Product } from './product.entity';

@Injectable()
export class ProductsRepository {
  constructor(@InjectRepository(Product) private readonly repository: Repository<Product>) {}

  async list(sellerId: string, filters: ListProductsDto) {
    const query = this.repository
      .createQueryBuilder('product')
      .where('product.sellerId = :sellerId', { sellerId });
    if (filters.category)
      query.andWhere('product.category = :category', { category: filters.category });
    if (filters.search?.trim()) {
      const search = `%${filters.search.trim().toLowerCase()}%`;
      query.andWhere(
        new Brackets((where) =>
          where
            .where('LOWER(product.sku) LIKE :search', { search })
            .orWhere('LOWER(product.name) LIKE :search', { search })
            .orWhere('LOWER(product.category) LIKE :search', { search }),
        ),
      );
    }
    query
      .orderBy('product.createdAt', 'DESC')
      .addOrderBy('product.id', 'ASC')
      .skip((filters.page - 1) * filters.limit)
      .take(filters.limit);
    return query.getManyAndCount();
  }

  create(sellerId: string, dto: CreateProductDto): Promise<Product> {
    return this.repository.save(
      this.repository.create({ ...dto, sellerId, sku: dto.sku.trim().toUpperCase() }),
    );
  }

  async seed(sellerId: string, products: CreateProductDto[]): Promise<number> {
    const existing = await this.repository
      .createQueryBuilder('product')
      .select('product.sku')
      .where('product.sellerId = :sellerId', { sellerId })
      .getMany();
    const skus = new Set(existing.map((product) => product.sku));
    const newProducts = products.filter((product) => !skus.has(product.sku));
    if (newProducts.length)
      await this.repository.insert(newProducts.map((product) => ({ ...product, sellerId })));
    return newProducts.length;
  }
}
