import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { PricingProfileRepository } from '../../infrastructure/repositories/pricing-profile.repository';
import { QuoteEntity } from '../../infrastructure/entities/quote.entity';
import { GeoPointDto } from '../../interfaces/dto/common/geo-point.dto';

export interface PricingResult {
  estimated_fare_yer: number;
  estimated_distance_km: number;
  base_fare_yer: number;
  per_km_rate_yer: number;
  min_fare_yer: number;
}

@Injectable()
export class PricingEngineService {
  constructor(
    private readonly pricingProfileRepository: PricingProfileRepository,
    private readonly logger: LoggerService,
  ) {}

  async calculateQuote(
    pickupLocation: GeoPointDto,
    dropoffLocation: GeoPointDto,
  ): Promise<PricingResult> {
    // Get pricing profile (zone-based or global)
    const profile = await this.pricingProfileRepository.findGlobal();

    // Calculate distance (Haversine formula simplified)
    const distanceKm = this.calculateDistance(
      pickupLocation.lat,
      pickupLocation.lng,
      dropoffLocation.lat,
      dropoffLocation.lng,
    );

    // Get pricing from runtime variables or profile
    const baseFareYer = parseInt(process.env.VAR_AMN_BASE_FARE_YER || '5000', 10);
    const perKmRateYer = parseInt(process.env.VAR_AMN_PER_KM_RATE_YER || '1000', 10);
    const minFareYer = parseInt(process.env.VAR_AMN_MIN_FARE_YER || '3000', 10);

    const estimatedFare = Math.max(baseFareYer + distanceKm * perKmRateYer, minFareYer);

    this.logger.log('Quote calculated', {
      distanceKm: distanceKm.toFixed(2),
      estimatedFareYer: estimatedFare,
      baseFareYer,
      perKmRateYer,
    });

    return {
      estimated_fare_yer: estimatedFare,
      estimated_distance_km: Math.round(distanceKm * 100) / 100,
      base_fare_yer: baseFareYer,
      per_km_rate_yer: perKmRateYer,
      min_fare_yer: minFareYer,
    };
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

