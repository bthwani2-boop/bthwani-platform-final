import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * AMN Maps Adapter
 *
 * Integrates with maps service for geocoding, routing, and distance calculation
 */
@Injectable()
export class AmnMapsAdapter {
  constructor(private readonly logger: LoggerService) {}

  async calculateDistance(
    pickup: { lat: number; lng: number },
    dropoff: { lat: number; lng: number },
  ): Promise<{ distanceKm: number; durationMinutes: number }> {
    this.logger.log('Calculate distance', {
      pickup,
      dropoff,
    });

    // TODO: Integrate with maps service
    // For now, return Haversine calculation
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(dropoff.lat - pickup.lat);
    const dLon = this.toRad(dropoff.lng - pickup.lng);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(pickup.lat)) *
        Math.cos(this.toRad(dropoff.lat)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceKm = R * c;

    return {
      distanceKm: Math.round(distanceKm * 100) / 100,
      durationMinutes: Math.round(distanceKm * 2), // Rough estimate: 2 min/km
    };
  }

  async geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
    this.logger.log('Geocode address', { address });

    // TODO: Integrate with maps service
    return null;
  }

  async reverseGeocode(lat: number, lng: number): Promise<string | null> {
    this.logger.log('Reverse geocode', { lat, lng });

    // TODO: Integrate with maps service
    return null;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

