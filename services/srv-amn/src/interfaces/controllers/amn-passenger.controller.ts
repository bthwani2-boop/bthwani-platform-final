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
import { PassengerCommandService } from '../../application/services/passenger-command.service';
import { TripLifecycleManagerService } from '../../application/services/trip-lifecycle-manager.service';
import { SosHandlerService } from '../../application/services/sos-handler.service';
import { NegotiationService } from '../../application/services/negotiation.service';
import { CreateQuoteDto } from '../dto/passenger/create-quote.dto';
import { CreateTripDto } from '../dto/passenger/create-trip.dto';
import { ListTripsDto } from '../dto/passenger/list-trips.dto';
import { SosDto } from '../dto/passenger/sos.dto';
import { StartNegotiationDto, ProposeNextRoundDto } from '../dto/passenger/negotiation.dto';
import { IdParamDto } from '../dto/common/id-param.dto';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RegionRestrictionGuard } from '../../core/guards/region-restriction.guard';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { QuoteRepository } from '../../infrastructure/repositories/quote.repository';
import { NotFoundException } from '@nestjs/common';

@Controller('api/amn')
export class AmnPassengerController {
  constructor(
    private readonly passengerCommandService: PassengerCommandService,
    private readonly tripLifecycleManager: TripLifecycleManagerService,
    private readonly sosHandler: SosHandlerService,
    private readonly negotiationService: NegotiationService,
    private readonly offerRepository: OfferRepository,
    private readonly tripRepository: TripRepository,
    private readonly quoteRepository: QuoteRepository,
  ) {}

  @Post('quotes')
  @UseGuards(JwtAuthGuard, IdempotencyGuard, RegionRestrictionGuard)
  @HttpCode(HttpStatus.CREATED)
  async createQuote(
    @Body() createDto: CreateQuoteDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.passengerCommandService.createQuote(user.sub, createDto);
  }

  @Get('quotes/:id')
  @UseGuards(JwtAuthGuard)
  async getQuote(
    @Param() params: IdParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const quote = await this.quoteRepository.findOne(params.id);
    if (!quote) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/quote_not_found',
        title: 'Quote Not Found',
        status: 404,
        code: 'AMN-404-QUOTE-NOT-FOUND',
        detail: `Quote with id ${params.id} not found`,
      });
    }

    // Verify quote belongs to user
    if (quote.passenger_id !== user.sub) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/quote_not_found',
        title: 'Quote Not Found',
        status: 404,
        code: 'AMN-404-QUOTE-NOT-FOUND',
        detail: `Quote with id ${params.id} not found`,
      });
    }

    return quote;
  }

  @Post('trips')
  @UseGuards(JwtAuthGuard, IdempotencyGuard, RegionRestrictionGuard)
  @HttpCode(HttpStatus.CREATED)
  async createTrip(
    @Body() createDto: CreateTripDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.passengerCommandService.createTrip(user.sub, createDto);
  }

  @Get('trips/:id')
  @UseGuards(JwtAuthGuard)
  async getTrip(
    @Param() params: IdParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.tripLifecycleManager.getTrip(params.id);
  }

  @Get('trips')
  @UseGuards(JwtAuthGuard)
  async listTrips(
    @Query() query: ListTripsDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const queryOptions: { status?: string; cursor?: string; limit?: number; role: 'passenger' } = {
      role: 'passenger',
    };
    if (query.status) {
      queryOptions.status = query.status;
    }
    if (query.cursor) {
      queryOptions.cursor = query.cursor;
    }
    if (query.limit) {
      queryOptions.limit = query.limit;
    }
    return this.tripLifecycleManager.listTrips(user.sub, queryOptions);
  }

  @Post('trips/:id/sos')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  async triggerSOS(
    @Param() params: IdParamDto,
    @Body() sosDto: SosDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.sosHandler.triggerSOS(params.id, user.sub, sosDto);
  }

  @Post('negotiations')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  async startNegotiation(
    @Body() startDto: StartNegotiationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    // Get offer to find trip
    const offer = await this.offerRepository.findOne(startDto.offer_id);
    if (!offer) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/offer_not_found',
        title: 'Offer Not Found',
        status: 404,
        code: 'AMN-404-OFFER-NOT-FOUND',
      });
    }

    const trip = await this.tripRepository.findOne(offer.trip_id);
    const pickupLocation = trip?.pickup_location as { lat: number; lng: number; city?: string; region?: string } | undefined;
    const negotiationContext: { cityCode?: string; regionCode?: string } = {};
    if (pickupLocation?.city) {
      negotiationContext.cityCode = pickupLocation.city;
    }
    if (pickupLocation?.region) {
      negotiationContext.regionCode = pickupLocation.region;
    }

    return this.negotiationService.startNegotiation(
      offer.trip_id,
      startDto.offer_id,
      startDto.proposed_fare_yer,
      startDto.idempotency_key,
      negotiationContext,
    );
  }

  @Get('negotiations/:id')
  @UseGuards(JwtAuthGuard)
  async getNegotiation(
    @Param() params: IdParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.negotiationService.getSession(params.id);
  }

  @Post('negotiations/:id/propose')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async proposeNextRound(
    @Param() params: IdParamDto,
    @Body() proposeDto: ProposeNextRoundDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.negotiationService.proposeNextRound(params.id, proposeDto.proposed_fare_yer);
  }
}

