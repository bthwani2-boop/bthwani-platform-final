import { Injectable } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { PricingProfileRepository } from '../../infrastructure/repositories/pricing-profile.repository';
import { QuoteEntity } from '../../infrastructure/entities/quote.entity';
import { GeoPointDto } from '../../interfaces/dto/common/geo-point.dto';
import { RuntimeVariablesService } from '@shared/services/runtime-variables.service';

export interface PricingResult {
  estimated_fare_yer: number;
  estimated_distance_km: number;
  base_fare_yer: number;
  per_km_rate_yer: number;
  min_fare_yer: number;
  breakdown?: {
    base_fare: number;
    distance_fare: number;
    night_surcharge?: number;
    total_before_min: number;
  };
}

export interface PricingContext {
  pickupLocation: GeoPointDto;
  dropoffLocation: GeoPointDto;
  cityCode?: string;
  regionCode?: string;
  zoneCode?: string;
  timestamp?: Date; // For night surcharge calculation
}

@Injectable()
export class PricingEngineService {
  constructor(
    private readonly pricingProfileRepository: PricingProfileRepository,
    private readonly runtimeVars: RuntimeVariablesService,
    private readonly logger: LoggerService,
  ) {}

  async calculateQuote(
    pickupLocation: GeoPointDto,
    dropoffLocation: GeoPointDto,
    context?: { cityCode?: string; regionCode?: string; zoneCode?: string },
  ): Promise<PricingResult> {
    // Calculate distance (Haversine formula)
    const distanceKm = this.calculateDistance(
      pickupLocation.lat,
      pickupLocation.lng,
      dropoffLocation.lat,
      dropoffLocation.lng,
    );

    // Get pricing variables with Control priority: Zone > City > Region > Global
    const pricingVars = await this.getPricingVariables(context);

    // Calculate base fare
    const baseFare = pricingVars.baseFareYer;

    // Calculate distance fare using slabs
    const distanceFare = this.calculateDistanceFare(distanceKm, pricingVars);

    // Calculate night surcharge if applicable
    const now = new Date();
    const nightSurcharge = this.calculateNightSurcharge(
      now,
      baseFare + distanceFare,
      pricingVars,
    );

    // Total before minimum fare check
    const totalBeforeMin = baseFare + distanceFare + nightSurcharge;

    // Apply minimum fare
    const estimatedFare = Math.max(totalBeforeMin, pricingVars.minFareYer);

    this.logger.log('Quote calculated (SSOT pricing)', {
      distanceKm: distanceKm.toFixed(2),
      estimatedFareYer: estimatedFare,
      baseFare,
      distanceFare,
      nightSurcharge,
      minFare: pricingVars.minFareYer,
      cityCode: context?.cityCode,
      regionCode: context?.regionCode,
    });

    return {
      estimated_fare_yer: estimatedFare,
      estimated_distance_km: Math.round(distanceKm * 100) / 100,
      base_fare_yer: baseFare,
      per_km_rate_yer: pricingVars.slab0_5KmRateYer, // Return first slab rate for backward compatibility
      min_fare_yer: pricingVars.minFareYer,
      breakdown: {
        base_fare: baseFare,
        distance_fare: distanceFare,
        ...(nightSurcharge > 0 ? { night_surcharge: nightSurcharge } : {}),
        total_before_min: totalBeforeMin,
      },
    };
  }

  /**
   * Calculate waiting fee (SSOT: 25 YER/min after 3 minutes)
   */
  async calculateWaitingFee(
    waitingMinutes: number,
    context?: { cityCode?: string; regionCode?: string; zoneCode?: string },
  ): Promise<number> {
    const pricingVars = await this.getPricingVariables(context);
    const freeMinutes = pricingVars.waitingFreeMinutes;
    const feePerMin = pricingVars.waitingFeePerMinYer;

    if (waitingMinutes <= freeMinutes) {
      return 0;
    }

    const chargeableMinutes = waitingMinutes - freeMinutes;
    return chargeableMinutes * feePerMin;
  }

  /**
   * Calculate cancellation fee (SSOT: 200 YER after 3 minutes)
   */
  async calculateCancellationFee(
    tripCreatedAt: Date,
    context?: { cityCode?: string; regionCode?: string; zoneCode?: string },
  ): Promise<number> {
    const pricingVars = await this.getPricingVariables(context);
    const freeWindowMinutes = pricingVars.cancelFreeWindowMinutes;
    const cancelFee = pricingVars.cancelFeeYer;

    const now = new Date();
    const minutesSinceCreation = (now.getTime() - tripCreatedAt.getTime()) / (1000 * 60);

    if (minutesSinceCreation <= freeWindowMinutes) {
      return 0;
    }

    return cancelFee;
  }

  /**
   * Get pricing variables with Control priority: Zone > City > Region > Global
   */
  private async getPricingVariables(context?: {
    cityCode?: string;
    regionCode?: string;
    zoneCode?: string;
  }): Promise<{
    baseFareYer: number;
    perMinRateYer: number;
    minFareYer: number;
    slab0_5KmRateYer: number;
    slab5_10KmRateYer: number;
    slab10_15KmRateYer: number;
    slab15PlusKmRateYer: number;
    nightSurchargePct: number;
    nightStartHour: number;
    nightEndHour: number;
    waitingFeePerMinYer: number;
    waitingFreeMinutes: number;
    cancelFeeYer: number;
    cancelFreeWindowMinutes: number;
  }> {
    // Control priority: Zone > City > Region > Global
    // Note: Zone scoping not yet implemented in RuntimeVariablesService, using City/Region for now
    const getVar = async (key: string, defaultValue: number): Promise<number> => {
      const varOptions: { city?: string; region?: string; defaultValue: string } = {
        defaultValue: defaultValue.toString(),
      };
      if (context?.cityCode) {
        varOptions.city = context.cityCode;
      }
      if (context?.regionCode) {
        varOptions.region = context.regionCode;
      }
      const value = await this.runtimeVars.getVar(key, varOptions);
      return typeof value === 'string' ? parseInt(value, 10) : (value as number) || defaultValue;
    };

    return {
      baseFareYer: await getVar('VAR_AMN_BASE_FARE_YER', 300),
      perMinRateYer: await getVar('VAR_AMN_PER_MIN_RATE_YER', 20),
      minFareYer: await getVar('VAR_AMN_MIN_FARE_YER', 600),
      slab0_5KmRateYer: await getVar('VAR_AMN_SLAB_0_5_KM_RATE_YER', 80),
      slab5_10KmRateYer: await getVar('VAR_AMN_SLAB_5_10_KM_RATE_YER', 70),
      slab10_15KmRateYer: await getVar('VAR_AMN_SLAB_10_15_KM_RATE_YER', 60),
      slab15PlusKmRateYer: await getVar('VAR_AMN_SLAB_15_PLUS_KM_RATE_YER', 55),
      nightSurchargePct: await getVar('VAR_AMN_NIGHT_SURCHARGE_PCT', 10),
      nightStartHour: await getVar('VAR_AMN_NIGHT_START_HOUR', 20),
      nightEndHour: await getVar('VAR_AMN_NIGHT_END_HOUR', 6),
      waitingFeePerMinYer: await getVar('VAR_AMN_WAITING_FEE_PER_MIN_YER', 25),
      waitingFreeMinutes: await getVar('VAR_AMN_WAITING_FREE_MINUTES', 3),
      cancelFeeYer: await getVar('VAR_AMN_CANCEL_FEE_YER', 200),
      cancelFreeWindowMinutes: await getVar('VAR_AMN_CANCEL_FREE_WINDOW_MINUTES', 3),
    };
  }

  /**
   * Calculate distance fare using slabs (SSOT: 0-5:80, 5-10:70, 10-15:60, >15:55)
   */
  private calculateDistanceFare(
    distanceKm: number,
    vars: {
      slab0_5KmRateYer: number;
      slab5_10KmRateYer: number;
      slab10_15KmRateYer: number;
      slab15PlusKmRateYer: number;
    },
  ): number {
    let totalFare = 0;
    let remainingKm = distanceKm;

    // Slab 0-5 km
    if (remainingKm > 0) {
      const kmInSlab = Math.min(remainingKm, 5);
      totalFare += kmInSlab * vars.slab0_5KmRateYer;
      remainingKm -= kmInSlab;
    }

    // Slab 5-10 km
    if (remainingKm > 0) {
      const kmInSlab = Math.min(remainingKm, 5);
      totalFare += kmInSlab * vars.slab5_10KmRateYer;
      remainingKm -= kmInSlab;
    }

    // Slab 10-15 km
    if (remainingKm > 0) {
      const kmInSlab = Math.min(remainingKm, 5);
      totalFare += kmInSlab * vars.slab10_15KmRateYer;
      remainingKm -= kmInSlab;
    }

    // Slab >15 km
    if (remainingKm > 0) {
      totalFare += remainingKm * vars.slab15PlusKmRateYer;
    }

    return totalFare;
  }

  /**
   * Calculate night surcharge (SSOT: +10% from 20:00-06:00)
   */
  private calculateNightSurcharge(
    timestamp: Date,
    baseAmount: number,
    vars: {
      nightSurchargePct: number;
      nightStartHour: number;
      nightEndHour: number;
    },
  ): number {
    // Get local time in Yemen (Asia/Aden timezone)
    const localTime = new Date(
      timestamp.toLocaleString('en-US', { timeZone: 'Asia/Aden' }),
    );
    const hour = localTime.getHours();

    // Check if within night hours (20:00-06:00)
    const isNightTime =
      hour >= vars.nightStartHour || hour < vars.nightEndHour;

    if (!isNightTime) {
      return 0;
    }

    // Calculate surcharge
    return Math.round((baseAmount * vars.nightSurchargePct) / 100);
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

