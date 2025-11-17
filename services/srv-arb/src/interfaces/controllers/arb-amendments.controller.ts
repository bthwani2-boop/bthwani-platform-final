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
  Req,
  UseGuards,
} from '@nestjs/common';
import { BookingAmendmentService } from '../../application/services/booking-amendment.service';
import { CreateAmendmentDto } from '../dto/amendments/create-amendment.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';
import { Request } from 'express';
import { AmendmentStatus } from '../../infrastructure/entities/booking-amendment.entity';

@Controller('api/arb/bookings/:booking_id/amendments')
export class ArbAmendmentsController {
  constructor(private readonly amendmentService: BookingAmendmentService) {}

  @Post()
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  async createAmendment(
    @Param('booking_id') bookingId: string,
    @Body() createDto: CreateAmendmentDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ): Promise<unknown> {
    return this.amendmentService.createAmendment(
      bookingId,
      user.sub,
      createDto,
      idempotencyKey,
      req,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async listAmendments(
    @Param('booking_id') bookingId: string,
    @Query('status') status?: AmendmentStatus,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.amendmentService.getAmendments(bookingId, user.sub, {
      status,
      cursor,
      limit: limit ? parseInt(limit.toString(), 10) : undefined,
    });
  }

  @Post(':amendment_id/accept')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async acceptAmendment(
    @Param('booking_id') bookingId: string,
    @Param('amendment_id') amendmentId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ): Promise<unknown> {
    return this.amendmentService.acceptAmendment(amendmentId, user.sub, idempotencyKey, req);
  }

  @Post(':amendment_id/reject')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async rejectAmendment(
    @Param('booking_id') bookingId: string,
    @Param('amendment_id') amendmentId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ): Promise<unknown> {
    return this.amendmentService.rejectAmendment(amendmentId, user.sub, idempotencyKey, req);
  }
}

