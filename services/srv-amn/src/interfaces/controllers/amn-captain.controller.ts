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
import { NegotiationService } from '../../application/services/negotiation.service';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import { NegotiationSessionRepository } from '../../infrastructure/repositories/negotiation-session.repository';
import { CaptainRespondOfferDto } from '../dto/captain/respond-offer.dto';
import { UpdateTripStatusDto } from '../dto/captain/update-trip-status.dto';
import { RespondToNegotiationDto } from '../dto/passenger/negotiation.dto';
import { IdParamDto } from '../dto/common/id-param.dto';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { FemaleCaptainGuard } from '../../core/guards/female-captain.guard';

@Controller('api/amn/captain')
@UseGuards(JwtAuthGuard, FemaleCaptainGuard)
export class AmnCaptainController {
  constructor(
    private readonly captainCommandService: CaptainCommandService,
    private readonly tripLifecycleManager: TripLifecycleManagerService,
    private readonly negotiationService: NegotiationService,
    private readonly offerRepository: OfferRepository,
    private readonly negotiationRepository: NegotiationSessionRepository,
  ) {}

  @Get('offers')
  async listOffers(
    @CurrentUser() user: JwtPayload,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    const queryOptions: { status?: string; cursor?: string; limit?: number } = {
      status: 'pending',
      limit: limit ? parseInt(limit.toString(), 10) : 20,
    };
    if (cursor) {
      queryOptions.cursor = cursor;
    }
    const offers = await this.offerRepository.findByCaptain(user.sub, queryOptions);
    return { offers };
  }

  @Post('offers/:id/accept')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async acceptOffer(
    @Param() params: IdParamDto,
    @Body() respondDto: CaptainRespondOfferDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.captainCommandService.acceptOffer(user.sub, params.id, {
      ...respondDto,
      idempotency_key: idempotencyKey,
    });
  }

  @Get('trips')
  async listTrips(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    const queryOptions: {
      status?: string;
      cursor?: string;
      limit?: number;
      role?: 'captain' | 'passenger';
    } = {
      limit: limit ? parseInt(limit.toString(), 10) : 20,
      role: 'captain',
    };
    if (status) {
      queryOptions.status = status;
    }
    if (cursor) {
      queryOptions.cursor = cursor;
    }
    return this.tripLifecycleManager.listTrips(user.sub, queryOptions);
  }

  @Post('trips/:id/status')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async updateTripStatus(
    @Param() params: IdParamDto,
    @Body() updateDto: UpdateTripStatusDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.captainCommandService.updateTripStatus(user.sub, params.id, updateDto);
  }

  @Post('negotiations/:id/respond')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async respondToNegotiation(
    @Param() params: IdParamDto,
    @Body() respondDto: RespondToNegotiationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.negotiationService.respondToNegotiation(params.id, user.sub, respondDto.response);
  }

  // Note: GET /api/amn/negotiations/{id} is a shared endpoint (tags: Passenger, Captain)
  // It's implemented in AmnPassengerController and can be used by both passenger and captain
  // No need for a separate captain-specific endpoint here

  @Get('negotiations')
  @UseGuards(JwtAuthGuard)
  async listNegotiations(
    @CurrentUser() user: JwtPayload,
    @Query('trip_id') tripId?: string,
    @Query('offer_id') offerId?: string,
  ): Promise<unknown> {
    if (tripId) {
      const negotiations = await this.negotiationRepository.findByTrip(tripId);
      // Filter by captain_id to ensure security
      return {
        negotiations: negotiations
          .filter((n) => n.captain_id === user.sub)
          .map((n) => this.negotiationService.mapToResponse(n)),
      };
    }

    if (offerId) {
      const negotiation = await this.negotiationRepository.findByOffer(offerId);
      if (negotiation && negotiation.captain_id === user.sub) {
        return {
          negotiations: [this.negotiationService.mapToResponse(negotiation)],
        };
      }
      return { negotiations: [] };
    }

    // If no filters, return empty (could be extended to list all captain negotiations)
    return { negotiations: [] };
  }
}
