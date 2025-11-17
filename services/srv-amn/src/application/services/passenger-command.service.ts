import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { QuoteRepository } from '../../infrastructure/repositories/quote.repository';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { PricingEngineService } from './pricing-engine.service';
import { TripMatchingService } from './trip-matching.service';
import { FamilyMahramValidatorService } from './family-mahram-validator.service';
import { QuoteEntity } from '../../infrastructure/entities/quote.entity';
import { TripEntity, TripStatus } from '../../infrastructure/entities/trip.entity';
import { CreateQuoteDto } from '../../interfaces/dto/passenger/create-quote.dto';
import { CreateTripDto } from '../../interfaces/dto/passenger/create-trip.dto';
import { RuntimeVariablesService } from '@shared/services/runtime-variables.service';

@Injectable()
export class PassengerCommandService {
  constructor(
    private readonly quoteRepository: QuoteRepository,
    private readonly tripRepository: TripRepository,
    private readonly pricingEngine: PricingEngineService,
    private readonly tripMatching: TripMatchingService,
    private readonly familyMahramValidator: FamilyMahramValidatorService,
    private readonly runtimeVars: RuntimeVariablesService,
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

    // Validate region restriction
    await this.validateRegionRestriction(createDto.pickup_location);

    // Calculate pricing with context (for scoping)
    const pricingContext: { cityCode?: string; regionCode?: string } = {};
    if (createDto.pickup_location.city) {
      pricingContext.cityCode = createDto.pickup_location.city;
    }
    if (createDto.pickup_location.region) {
      pricingContext.regionCode = createDto.pickup_location.region;
    }
    const pricing = await this.pricingEngine.calculateQuote(
      createDto.pickup_location,
      createDto.dropoff_location,
      pricingContext,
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

    // Validate payment method (cash or wallet only)
    if (createDto.payment_method !== 'cash' && createDto.payment_method !== 'wallet') {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/invalid_payment_method',
        title: 'Invalid Payment Method',
        status: 400,
        code: 'AMN-400-INVALID-PAYMENT-METHOD',
        detail: `Payment method must be 'cash' or 'wallet'. Received: ${createDto.payment_method}`,
      });
    }

    // Validate family/mahram requirements
    if (createDto.preferences) {
      await this.familyMahramValidator.validateFamilyMahram(
        passengerId,
        createDto.preferences,
      );
    }

    // Validate region restriction
    await this.validateRegionRestriction(quote.pickup_location);

    // Create trip
    const trip = new TripEntity();
    trip.passenger_id = passengerId;
    trip.quote_id = createDto.quote_id;
    trip.pickup_location = quote.pickup_location;
    trip.dropoff_location = quote.dropoff_location;
    trip.status = TripStatus.PENDING;
    trip.fare_yer = quote.estimated_fare_yer;
    trip.idempotency_key = createDto.idempotency_key;
    trip.payment_method = createDto.payment_method; // Store payment method
    if (createDto.preferences) {
      trip.preferences = createDto.preferences; // Store preferences
    }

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

  /**
   * Validate region restriction for location
   */
  private async validateRegionRestriction(
    location?: { lat: number; lng: number; city?: string; region?: string },
  ): Promise<void> {
    if (!location) {
      return;
    }

    const cityCode = location.city;
    const regionCode = location.region;

    if (!cityCode && !regionCode) {
      return; // No validation if no city/region specified
    }

    try {
      const varOptions: { city?: string; region?: string; defaultValue: string } = {
        defaultValue: '[]',
      };
      if (cityCode) {
        varOptions.city = cityCode;
      }
      if (regionCode) {
        varOptions.region = regionCode;
      }
      const allowedRegions = await this.runtimeVars.getVar('VAR_AMN_ALLOWED_REGIONS', varOptions);

      let allowedRegionsArray: string[] = [];
      if (typeof allowedRegions === 'string') {
        try {
          allowedRegionsArray = JSON.parse(allowedRegions);
        } catch {
          this.logger.warn('Invalid VAR_AMN_ALLOWED_REGIONS format', { allowedRegions });
          return; // Fail open if config is invalid
        }
      } else if (Array.isArray(allowedRegions)) {
        allowedRegionsArray = allowedRegions;
      }

      // If no restrictions configured, allow
      if (allowedRegionsArray.length === 0) {
        return;
      }

      // Check if city or region is in allowed list
      const isAllowed = cityCode
        ? allowedRegionsArray.includes(cityCode.toLowerCase())
        : regionCode
          ? allowedRegionsArray.includes(regionCode.toLowerCase())
          : false;

      if (!isAllowed) {
        throw new BadRequestException({
          type: 'https://errors.bthwani.com/amn/region_not_allowed',
          title: 'Region Not Allowed',
          status: 400,
          code: 'AMN-400-REGION-NOT-ALLOWED',
          detail: `خدمة أماني غير متاحة في هذه المنطقة. المناطق المتاحة: ${allowedRegionsArray.join(', ')}`,
        });
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      // Fail open if there's an error checking restrictions
      this.logger.warn('Error checking region restriction', {
        error: error instanceof Error ? error.message : String(error),
        cityCode,
        regionCode,
      });
    }
  }
}

