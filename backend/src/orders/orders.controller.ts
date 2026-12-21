import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { FilterOrdersDto } from './dto/filter-orders.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Get() list(@CurrentUser() user: { sub: string }, @Query() filters: FilterOrdersDto) {
    return this.orders.list(user.sub, filters);
  }
  @Get(':id') detail(@CurrentUser() user: { sub: string }, @Param('id') id: string) {
    return this.orders.detail(user.sub, id);
  }
  @Post() create(@CurrentUser() user: { sub: string }, @Body() dto: CreateOrderDto) {
    return this.orders.create(user.sub, dto);
  }
  @Patch(':id/status') updateStatus(
    @CurrentUser() user: { sub: string },
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.orders.updateStatus(user.sub, id, dto.status);
  }
}
