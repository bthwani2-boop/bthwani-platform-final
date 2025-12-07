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
import { CancelTripDto } from '../dto/passenger/cancel-trip.dto';
import { RateTripDto } from '../dto/passenger/rate-trip.dto';
import { CreateOfferDto } from '../dto/passenger/create-offer.dto';
import { RespondOfferDto } from '../dto/passenger/respond-offer.dto';
import { PlacesAutocompleteDto } from '../dto/passenger/places-autocomplete.dto';
import { IdParamDto } from '../dto/common/id-param.dto';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RegionRestrictionGuard } from '../../core/guards/region-restriction.guard';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { TripEntity, TripStatus } from '../../infrastructure/entities/trip.entity';
import { AmnOfferEntity, OfferStatus } from '../../infrastructure/entities/offer.entity';
import { AmnMapsAdapter } from '@modules/amn/adapters/maps.adapter';

@Controller('api/amn')
export class AmnPassengerController {
  constructor(
    private readonly passengerCommandService: PassengerCommandService,
    private readonly tripLifecycleManager: TripLifecycleManagerService,
    private readonly sosHandler: SosHandlerService,
    private readonly negotiationService: NegotiationService,
    private readonly offerRepository: OfferRepository,
    private readonly tripRepository: TripRepository,
    private readonly mapsAdapter: AmnMapsAdapter,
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
  async getTrip(@Param() params: IdParamDto, @CurrentUser() user: JwtPayload): Promise<unknown> {
    return this.tripLifecycleManager.getTrip(params.id);
  }

  @Get('trips')
  @UseGuards(JwtAuthGuard)
  async listTrips(@Query() query: ListTripsDto, @CurrentUser() user: JwtPayload): Promise<unknown> {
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

  @Post('trips/:id/cancel')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async cancelTrip(
    @Param() params: IdParamDto,
    @Body() cancelDto: CancelTripDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.tripLifecycleManager.cancelTrip(params.id, user.sub, idempotencyKey);
  }

  @Post('trips/:id/rating')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async rateTrip(
    @Param() params: IdParamDto,
    @Body() rateDto: RateTripDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const trip = await this.tripRepository.findOne(params.id);
    if (!trip || trip.passenger_id !== user.sub) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
        detail: `Trip ${params.id} not found`,
      });
    }

    if (trip.status !== TripStatus.COMPLETED) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/trip_not_completed',
        title: 'Trip Not Completed',
        status: 400,
        code: 'AMN-400-TRIP-NOT-COMPLETED',
        detail: 'Trip must be completed before rating',
      });
    }

    trip.rating = rateDto.rating;
    if (rateDto.feedback) {
      trip.feedback = rateDto.feedback;
    }
    if (rateDto.safety_flags) {
      trip.metadata = {
        ...trip.metadata,
        safety_flags: rateDto.safety_flags,
      };
    }

    await this.tripRepository.update(trip);
    return trip;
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

  @Post('trips/:id/offers')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  async createOffer(
    @Param() params: IdParamDto,
    @Body() createDto: CreateOfferDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const trip = await this.tripRepository.findOne(params.id);
    if (!trip || trip.passenger_id !== user.sub) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
        detail: `Trip ${params.id} not found`,
      });
    }

    // Check idempotency
    const existing = await this.offerRepository.findByIdempotencyKey(idempotencyKey);
    if (existing) {
      return existing;
    }

    const offer = new AmnOfferEntity();
    offer.trip_id = params.id;
    offer.idempotency_key = idempotencyKey;
    offer.status = OfferStatus.PENDING;
    offer.metadata = {
      offer_type: 'passenger_counter',
      offered_by: user.sub,
      pricing: createDto.pricing,
      notes: createDto.notes,
    };

    const savedOffer = await this.offerRepository.create(offer);
    return savedOffer;
  }

  @Post('trips/:id/offers/:offer_id/accept')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  async acceptOffer(
    @Param('id') tripId: string,
    @Param('offer_id') offerId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const trip = await this.tripRepository.findOne(tripId);
    if (!trip || trip.passenger_id !== user.sub) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
      });
    }

    const offer = await this.offerRepository.findOne(offerId);
    if (!offer || offer.trip_id !== tripId) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/offer_not_found',
        title: 'Offer Not Found',
        status: 404,
        code: 'AMN-404-OFFER-NOT-FOUND',
      });
    }

    if (offer.status !== OfferStatus.PENDING) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/offer_already_processed',
        title: 'Offer Already Processed',
        status: 400,
        code: 'AMN-400-OFFER-ALREADY-PROCESSED',
      });
    }

    offer.status = OfferStatus.ACCEPTED;
    offer.idempotency_key = idempotencyKey;
    await this.offerRepository.update(offer);

    return offer;
  }

  @Get('places/suggestions')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async autocompletePlaces(
    @Query() query: PlacesAutocompleteDto,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<{ suggestions: Array<{ placeId: string; description: string; mainText: string; secondaryText?: string }>; nextCursor?: string }> {
    // Validate limit if provided (1-100 range per OpenAPI)
    const maxLimit = limit ? Math.min(Math.max(1, limit), 100) : 20;
    
    // Call Maps Adapter for autocomplete
    const results = await this.mapsAdapter.autocomplete(query.query, {
      language: 'ar', // Default to Arabic, can be made configurable
    });
    
    // Limit results
    const suggestions = results.slice(0, maxLimit).map((result) => ({
      placeId: result.placeId,
      description: result.description,
      mainText: result.mainText,
      secondaryText: result.secondaryText,
    }));
    
    // Build response
    const response: { suggestions: typeof suggestions; nextCursor?: string } = {
      suggestions,
    };
    
    // Add nextCursor if there are more results (pagination support)
    if (results.length > maxLimit && cursor !== 'end') {
      // Simple cursor implementation: use last placeId as cursor
      // In production, use a proper pagination token
      response.nextCursor = results[maxLimit - 1]?.placeId || undefined;
    }
    
    return response;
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
    const pickupLocation = trip?.pickup_location as
      | { lat: number; lng: number; city?: string; region?: string }
      | undefined;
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
    // Shared endpoint for both passenger and captain (tags: Passenger, Captain in OpenAPI)
    return this.negotiationService.getSession(params.id, user.sub);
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
