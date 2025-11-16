import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { QuoteRepository } from '../../infrastructure/repositories/quote.repository';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { PricingEngineService } from './pricing-engine.service';
import { TripMatchingService } from './trip-matching.service';
import { QuoteEntity } from '../../infrastructure/entities/quote.entity';
import { TripEntity, TripStatus } from '../../infrastructure/entities/trip.entity';
import { CreateQuoteDto } from '../../interfaces/dto/passenger/create-quote.dto';
import { CreateTripDto } from '../../interfaces/dto/passenger/create-trip.dto';

@Injectable()
export class PassengerCommandService {
  constructor(
    private readonly quoteRepository: QuoteRepository,
    private readonly tripRepository: TripRepository,
    private readonly pricingEngine: PricingEngineService,
    private readonly tripMatching: TripMatchingService,
    private readonly logger: LoggerService,
  ) {}

  async createQuote(
    passengerId: string,
    createDto: CreateQuoteDto,
  ): Promise<QuoteEntity> {
    // Check idempotency
    const existing = await this.quoteRepository.findByIdempotencyKey(createDto.idempotency_key);
    if (existing) {
      return existing;
    }

    // Calculate pricing
    const pricing = await this.pricingEngine.calculateQuote(
      createDto.pickup_location,
      createDto.dropoff_location,
    );

    // Create quote
    const quote = new QuoteEntity();
    quote.passenger_id = passengerId;
    quote.pickup_location = createDto.pickup_location;
    quote.dropoff_location = createDto.dropoff_location;
    quote.estimated_distance_km = pricing.estimated_distance_km;
    quote.estimated_fare_yer = pricing.estimated_fare_yer;
    quote.idempotency_key = createDto.idempotency_key;
    quote.expires_at = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    const savedQuote = await this.quoteRepository.create(quote);

    this.logger.log('Quote created', {
      quoteId: savedQuote.id,
      passengerId,
      estimatedFare: pricing.estimated_fare_yer,
    });

    return savedQuote;
  }

  async createTrip(
    passengerId: string,
    createDto: CreateTripDto,
  ): Promise<TripEntity> {
    // Check idempotency
    const existing = await this.tripRepository.findByIdempotencyKey(createDto.idempotency_key);
    if (existing) {
      return existing;
    }

    // Get quote
    const quote = await this.quoteRepository.findOne(createDto.quote_id);
    if (!quote) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/quote_not_found',
        title: 'Quote Not Found',
        status: 404,
        code: 'AMN-404-QUOTE-NOT-FOUND',
        detail: `Quote ${createDto.quote_id} not found`,
      });
    }

    // Check quote expiration
    if (quote.expires_at && quote.expires_at < new Date()) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/quote_expired',
        title: 'Quote Expired',
        status: 400,
        code: 'AMN-400-QUOTE-EXPIRED',
        detail: 'Quote has expired',
      });
    }

    // Create trip
    const trip = new TripEntity();
    trip.passenger_id = passengerId;
    trip.quote_id = createDto.quote_id;
    trip.pickup_location = quote.pickup_location;
    trip.dropoff_location = quote.dropoff_location;
    trip.status = TripStatus.PENDING;
    trip.fare_yer = quote.estimated_fare_yer;
    trip.idempotency_key = createDto.idempotency_key;

    const savedTrip = await this.tripRepository.create(trip);

    // Find available captains and create offers
    const availableCaptains = await this.tripMatching.findAvailableCaptains(savedTrip.id);
    if (availableCaptains.length > 0) {
      await this.tripMatching.createOfferForCaptains(
        savedTrip.id,
        availableCaptains.slice(0, 10), // Limit to 10 offers
        createDto.idempotency_key,
      );
    }

    this.logger.log('Trip created', {
      tripId: savedTrip.id,
      passengerId,
      quoteId: createDto.quote_id,
    });

    return savedTrip;
  }
}

