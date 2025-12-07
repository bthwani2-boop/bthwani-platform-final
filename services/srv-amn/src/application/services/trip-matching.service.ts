import { Injectable, NotFoundException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import { CaptainAvailabilityRepository } from '../../infrastructure/repositories/captain-availability.repository';
import { TripEntity } from '../../infrastructure/entities/trip.entity';
import { AmnOfferEntity, OfferStatus } from '../../infrastructure/entities/offer.entity';
import { CaptainIdentityAdapter } from '@modules/captain/adapters/captain-identity.adapter';
import { AmnMapsAdapter } from '@modules/amn/adapters/maps.adapter';
import { RuntimeVariablesService } from '@shared/services/runtime-variables.service';

export interface CaptainMatch {
  captain_id: string;
  distance_km: number;
  estimated_eta_minutes: number;
  proximity_score: number; // 0-1, higher = closer
}

@Injectable()
export class TripMatchingService {
  constructor(
    private readonly tripRepository: TripRepository,
    private readonly offerRepository: OfferRepository,
    private readonly captainAvailabilityRepository: CaptainAvailabilityRepository,
    private readonly identityAdapter: CaptainIdentityAdapter,
    private readonly mapsAdapter: AmnMapsAdapter,
    private readonly runtimeVars: RuntimeVariablesService,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Find available captains with proximity and ETA ranking
   * Returns sorted list (closest first)
   */
  async findAvailableCaptains(tripId: string): Promise<string[]> {
    // Get trip for location
    const trip = await this.tripRepository.findOne(tripId);
    if (!trip) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
        detail: `Trip ${tripId} not found`,
      });
    }

    // Get max match radius from runtime vars
    const maxRadiusKm = await this.getMaxMatchRadius(trip);

    // Get available captains
    const availableCaptains = await this.captainAvailabilityRepository.findAvailableCaptains();

    // Filter out captains who already have pending offers for this trip
    const existingOffers = await this.offerRepository.findByTrip(tripId);
    const captainIdsWithOffers = new Set(
      existingOffers
        .filter((o) => o.status === OfferStatus.PENDING && o.captain_id)
        .map((o) => o.captain_id!),
    );

    // Filter by AMN eligibility and calculate proximity/ETA
    // SSOT requirement: AMN service is for female captains only
    const matches: CaptainMatch[] = [];
    const pickupLocation = trip.pickup_location as { lat: number; lng: number } | undefined;

    for (const captain of availableCaptains) {
      const captainId = captain.captain_id;

      // Skip if already has pending offer
      if (captainIdsWithOffers.has(captainId)) {
        continue;
      }

      // Check AMN eligibility (female only)
      try {
        const eligibility = await this.identityAdapter.getCaptainEligibility(captainId);
        if (!eligibility.amn.eligible) {
          this.logger.debug('Captain not eligible for AMN', {
            captainId,
            reason: eligibility.amn.reason,
          });
          continue;
        }
      } catch (error) {
        this.logger.warn('Failed to check AMN eligibility for captain', {
          captainId,
          error: error instanceof Error ? error.message : String(error),
        });
        // Skip this captain if eligibility check fails
        continue;
      }

      // Calculate proximity if captain has location
      if (pickupLocation && captain.location) {
        const captainLocation = captain.location as { lat: number; lng: number };
        let distanceKm: number;
        let estimatedEtaMinutes: number;

        try {
          // Use Maps Adapter for accurate distance calculation (with fallback to Haversine)
          const distanceResult = await this.mapsAdapter.calculateDistance(
            { lat: pickupLocation.lat, lng: pickupLocation.lng },
            { lat: captainLocation.lat, lng: captainLocation.lng },
          );
          distanceKm = distanceResult.distanceKm;
          estimatedEtaMinutes = Math.round(distanceResult.durationMinutes);
        } catch (error) {
          // Fallback to Haversine if Maps API fails
          this.logger.warn('Maps API failed, using Haversine fallback', {
            captainId,
            error: error instanceof Error ? error.message : String(error),
          });
          distanceKm = this.calculateDistance(
            pickupLocation.lat,
            pickupLocation.lng,
            captainLocation.lat,
            captainLocation.lng,
          );
          estimatedEtaMinutes = Math.round(distanceKm * 2);
        }

        // Filter by max radius
        if (distanceKm > maxRadiusKm) {
          this.logger.debug('Captain outside max radius', {
            captainId,
            distanceKm,
            maxRadiusKm,
          });
          continue;
        }

        // Calculate proximity score (0-1, higher = closer)
        const proximityScore = Math.max(0, 1 - distanceKm / maxRadiusKm);

        matches.push({
          captain_id: captainId,
          distance_km: Math.round(distanceKm * 100) / 100,
          estimated_eta_minutes: estimatedEtaMinutes,
          proximity_score: proximityScore,
        });
      } else {
        // No location data - add with default values (will be ranked lower)
        matches.push({
          captain_id: captainId,
          distance_km: Infinity,
          estimated_eta_minutes: Infinity,
          proximity_score: 0,
        });
      }
    }

    // Sort by proximity score (closest first), then by ETA
    matches.sort((a, b) => {
      if (a.proximity_score !== b.proximity_score) {
        return b.proximity_score - a.proximity_score; // Higher score first
      }
      return a.estimated_eta_minutes - b.estimated_eta_minutes; // Lower ETA first
    });

    const eligibleCaptainIds = matches.map((m) => m.captain_id);

    this.logger.log('Found available AMN-eligible captains (proximity-ranked)', {
      tripId,
      availableCount: eligibleCaptainIds.length,
      totalAvailable: availableCaptains.length,
      maxRadiusKm,
      topMatches: matches.slice(0, 5).map((m) => ({
        captainId: m.captain_id,
        distanceKm: m.distance_km,
        etaMinutes: m.estimated_eta_minutes,
      })),
    });

    return eligibleCaptainIds;
  }

  async createOfferForCaptains(
    tripId: string,
    captainIds: string[],
    idempotencyKey: string,
  ): Promise<AmnOfferEntity[]> {
    const offers: AmnOfferEntity[] = [];

    for (const captainId of captainIds) {
      const offer = new AmnOfferEntity();
      offer.trip_id = tripId;
      offer.captain_id = captainId;
      offer.status = OfferStatus.PENDING;
      offer.idempotency_key = `${idempotencyKey}-${captainId}`;

      const savedOffer = await this.offerRepository.create(offer);
      offers.push(savedOffer);
    }

    this.logger.log('Created offers for captains', {
      tripId,
      offerCount: offers.length,
    });

    return offers;
  }

  /**
   * Get max match radius from runtime vars with scoping
   */
  private async getMaxMatchRadius(trip: TripEntity): Promise<number> {
    const cityCode = (trip.pickup_location as { city?: string })?.city;
    const regionCode = (trip.pickup_location as { region?: string })?.region;

    const varOptions: { city?: string; region?: string; defaultValue: string } = {
      defaultValue: '10',
    };
    if (cityCode) {
      varOptions.city = cityCode;
    }
    if (regionCode) {
      varOptions.region = regionCode;
    }
    const maxRadius = await this.runtimeVars.getVar('VAR_AMN_MAX_MATCH_RADIUS_KM', varOptions);

    return typeof maxRadius === 'string' ? parseInt(maxRadius, 10) : (maxRadius as number) || 10;
  }

  /**
   * Calculate distance using Haversine formula
   */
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
