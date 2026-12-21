import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateQuestionDto } from './dto/create-question.dto';
import { FilterQuestionsDto } from './dto/filter-questions.dto';
import { ReplyQuestionDto } from './dto/reply-question.dto';
import { UpdateQuestionStatusDto } from './dto/update-question-status.dto';
import { QuestionsService } from './questions.service';

@Controller()
export class QuestionsController {
  constructor(private readonly questions: QuestionsService) {}
  @UseGuards(JwtAuthGuard) @Get('questions/stats') stats(
    @CurrentUser() user: { sub: string },
    @Query() filters: FilterQuestionsDto,
  ) {
    return this.questions.stats(user.sub, filters);
  }
  @UseGuards(JwtAuthGuard) @Get('questions/unresolved') unresolved(
    @CurrentUser() user: { sub: string },
    @Query() filters: FilterQuestionsDto,
  ) {
    return this.questions.list(user.sub, filters, true);
  }
  @UseGuards(JwtAuthGuard) @Get('questions') list(
    @CurrentUser() user: { sub: string },
    @Query() filters: FilterQuestionsDto,
  ) {
    return this.questions.list(user.sub, filters);
  }
  @UseGuards(JwtAuthGuard) @Get('questions/:id') detail(
    @CurrentUser() user: { sub: string },
    @Param('id') id: string,
  ) {
    return this.questions.detail(user.sub, id);
  }
  @UseGuards(JwtAuthGuard) @Post('questions/:id/replies') reply(
    @CurrentUser() user: { sub: string },
    @Param('id') id: string,
    @Body() dto: ReplyQuestionDto,
  ) {
    return this.questions.reply(user.sub, id, dto);
  }
  @UseGuards(JwtAuthGuard) @Patch('questions/:id/status') status(
    @CurrentUser() user: { sub: string },
    @Param('id') id: string,
    @Body() dto: UpdateQuestionStatusDto,
  ) {
    return this.questions.updateStatus(user.sub, id, dto.status);
  }
  @UseGuards(JwtAuthGuard) @Get('orders/:orderId/questions') byOrder(
    @CurrentUser() user: { sub: string },
    @Param('orderId') orderId: string,
  ) {
    return this.questions.byOrder(user.sub, orderId);
  }
  @UseGuards(JwtAuthGuard) @Post('orders/:orderId/question-access') access(
    @CurrentUser() user: { sub: string },
    @Param('orderId') orderId: string,
  ) {
    return this.questions.issueAccess(user.sub, orderId);
  }
  @Post('orders/:orderId/questions') create(
    @Param('orderId') orderId: string,
    @Headers('x-order-access-token') token: string | undefined,
    @Body() dto: CreateQuestionDto,
  ) {
    return this.questions.create(orderId, token, dto);
  }
}
