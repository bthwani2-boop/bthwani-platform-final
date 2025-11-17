import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ReportCommandService } from '../../application/services/report-command.service';
import { ReportQueryService } from '../../application/services/report-query.service';
import { MatchCommandService } from '../../application/services/match-command.service';
import { ClaimService } from '../../application/services/claim.service';
import { ChatService } from '../../application/services/chat.service';
import { CreateReportDto } from '../dto/reports/create-report.dto';
import { ListReportsDto } from '../dto/reports/list-reports.dto';
import { RespondMatchDto } from '../dto/matches/respond-match.dto';
import { CreateClaimDto } from '../dto/claims/create-claim.dto';
import { CreateMessageDto } from '../dto/chat/create-message.dto';
import { ListMessagesDto } from '../dto/chat/list-messages.dto';
import { IdParamDto } from '../dto/common/id-param.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';
import { UseInterceptors } from '@nestjs/common';
import { PiiMaskInterceptor } from '../interceptors/pii-mask.interceptor';
import { RateLimit, RateLimitGuard } from '../../../core/guards/rate-limit.guard';

@Controller('api/mrf')
@UseInterceptors(PiiMaskInterceptor)
export class MrfUserController {
  constructor(
    private readonly reportCommandService: ReportCommandService,
    private readonly reportQueryService: ReportQueryService,
    private readonly matchCommandService: MatchCommandService,
    private readonly claimService: ClaimService,
    private readonly chatService: ChatService,
  ) {}

  @Post('reports')
  @UseGuards(JwtAuthGuard, IdempotencyGuard, RateLimitGuard)
  @RateLimit({ ttl: 86400, limit: 10 }) // 10 reports per day
  @HttpCode(HttpStatus.CREATED)
  async createReport(
    @Body() createDto: CreateReportDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.reportCommandService.createReport(user.sub, createDto);
  }

  @Get('reports/:id')
  @UseGuards(JwtAuthGuard)
  async getReport(
    @Param() params: IdParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.reportQueryService.getReport(params.id, user.sub);
  }

  @Get('reports')
  @UseGuards(JwtAuthGuard)
  async listReports(
    @Query() query: ListReportsDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.reportQueryService.listReports(user.sub, query);
  }

  @Get('reports/:id/matches')
  @UseGuards(JwtAuthGuard)
  async getMatches(
    @Param() params: IdParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.reportQueryService.getMatchesForReport(params.id, user.sub);
  }

  @Post('matches/:id/respond')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async respondToMatch(
    @Param() params: IdParamDto,
    @Body() respondDto: RespondMatchDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.matchCommandService.respondToMatch(params.id, user.sub, respondDto);
  }

  @Post('matches/:id/claims')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  async createClaim(
    @Param() params: IdParamDto,
    @Body() createDto: CreateClaimDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.claimService.createClaim(params.id, user.sub, createDto);
  }

  @Post('matches/:id/messages')
  @UseGuards(JwtAuthGuard, IdempotencyGuard, RateLimitGuard)
  @RateLimit({ ttl: 3600, limit: 50 }) // 50 messages per hour
  @HttpCode(HttpStatus.CREATED)
  async sendMessage(
    @Param() params: IdParamDto,
    @Body() createDto: CreateMessageDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.chatService.sendMessage(params.id, user.sub, createDto);
  }

  @Get('matches/:id/messages')
  @UseGuards(JwtAuthGuard)
  async listMessages(
    @Param() params: IdParamDto,
    @Query() query: ListMessagesDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.chatService.getMessages(params.id, user.sub, {
      cursor: query.cursor,
      limit: query.limit,
    });
  }
}

