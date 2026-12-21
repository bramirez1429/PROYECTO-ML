import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { ProductsService } from './products.service';

@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}
  @Get() list(@CurrentUser() user: { sub: string }, @Query() filters: ListProductsDto) {
    return this.products.list(user.sub, filters);
  }
  @Post() create(@CurrentUser() user: { sub: string }, @Body() dto: CreateProductDto) {
    return this.products.create(user.sub, dto);
  }
}
