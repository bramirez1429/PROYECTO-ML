import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MetricsService } from './metrics.service';

@UseGuards(JwtAuthGuard)
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metrics: MetricsService) {}
  @Get('overview') overview(@CurrentUser() user: { sub: string }) {
    return this.metrics.overview(user.sub);
  }
  @Get('trends') trends(@CurrentUser() user: { sub: string }) {
    return this.metrics.trends(user.sub);
  }
  @Get('top-products') topProducts(@CurrentUser() user: { sub: string }) {
    return this.metrics.topProducts(user.sub);
  }
  @Get('questions') questions(@CurrentUser() user: { sub: string }) {
    return this.metrics.questions(user.sub);
  }
}
