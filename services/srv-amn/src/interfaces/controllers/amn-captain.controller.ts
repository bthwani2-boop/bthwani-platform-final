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
import { CaptainCommandService } from '../../application/services/captain-command.service';
import { TripLifecycleManagerService } from '../../application/services/trip-lifecycle-manager.service';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import { RespondOfferDto } from '../dto/captain/respond-offer.dto';
import { UpdateTripStatusDto } from '../dto/captain/update-trip-status.dto';
import { IdParamDto } from '../dto/common/id-param.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';

@Controller('api/amn/captain')
export class AmnCaptainController {
  constructor(
    private readonly captainCommandService: CaptainCommandService,
    private readonly tripLifecycleManager: TripLifecycleManagerService,
    private readonly offerRepository: OfferRepository,
  ) {}

  @Get('offers')
  @UseGuards(JwtAuthGuard)
  async listOffers(
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const offers = await this.offerRepository.findByCaptain(user.sub, {
      status: 'pending',
      cursor,
      limit: limit ? parseInt(limit.toString(), 10) : 20,
    });
    return { offers };
  }

  @Post('offers/:id/accept')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async acceptOffer(
    @Param() params: IdParamDto,
    @Body() respondDto: RespondOfferDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.captainCommandService.acceptOffer(user.sub, params.id, respondDto);
  }

  @Get('trips')
  @UseGuards(JwtAuthGuard)
  async listTrips(
    @Query('status') status?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.tripLifecycleManager.listTrips(user.sub, {
      status,
      cursor,
      limit: limit ? parseInt(limit.toString(), 10) : 20,
      role: 'captain',
    });
  }

  @Post('trips/:id/status')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async updateTripStatus(
    @Param() params: IdParamDto,
    @Body() updateDto: UpdateTripStatusDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.captainCommandService.updateTripStatus(user.sub, params.id, updateDto);
  }
}

