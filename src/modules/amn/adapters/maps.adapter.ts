import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * Maps Provider Type
 */
type MapsProvider = 'google' | 'mapbox';

/**
 * Place Autocomplete Result
 */
export interface PlaceAutocompleteResult {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText?: string;
  types?: string[];
}

/**
 * Geocode Result
 */
export interface GeocodeResult {
  lat: number;
  lng: number;
  formattedAddress?: string;
  placeId?: string;
}

/**
 * Distance Matrix Result
 */
export interface DistanceMatrixResult {
  distanceKm: number;
  durationMinutes: number;
  distanceMeters: number;
  durationSeconds: number;
}

/**
 * AMN Maps Adapter
 *
 * Integrates with maps service (Google Maps or Mapbox) for:
 * - Places autocomplete
 * - Geocoding (address to coordinates)
 * - Reverse geocoding (coordinates to address)
 * - Distance matrix calculation
 *
 * Falls back to Haversine formula if Maps API is unavailable.
 */
@Injectable()
export class AmnMapsAdapter {
  private readonly mapsApiKey: string | null;
  private readonly mapsApiUrl: string;
  private readonly mapsProvider: MapsProvider;
  private readonly mapsTimeout: number;
  private readonly httpClient;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    private readonly logger: LoggerService,
  ) {
    this.mapsApiKey = this.configService.get<string>('MAPS_API_KEY') || null;
    this.mapsApiUrl =
      this.configService.get<string>('MAPS_API_URL') ||
      'https://maps.googleapis.com/maps/api';
    this.mapsProvider =
      (this.configService.get<string>('MAPS_PROVIDER') as MapsProvider) || 'google';
    this.mapsTimeout = parseInt(
      this.configService.get<string>('MAPS_TIMEOUT_MS') || '5000',
      10,
    );

    // Create HTTP client with timeout
    this.httpClient = this.httpService.axiosRef;
  }

  /**
   * Places Autocomplete
   *
   * Returns list of place suggestions based on input query.
   */
  async autocomplete(
    input: string,
    options?: {
      location?: { lat: number; lng: number };
      radius?: number;
      language?: string;
    },
  ): Promise<PlaceAutocompleteResult[]> {
    this.logger.log('Places autocomplete', { input, options });

    if (!this.mapsApiKey) {
      this.logger.warn('Maps API key not configured, returning empty results');
      return [];
    }

    if (this.mapsProvider === 'google') {
      return this.googleAutocomplete(input, options);
    } else if (this.mapsProvider === 'mapbox') {
      return this.mapboxAutocomplete(input, options);
    }

    this.logger.warn(`Unsupported maps provider: ${this.mapsProvider}`);
    return [];
  }

  /**
   * Geocode Address
   *
   * Converts address string to coordinates (lat, lng).
   */
  async geocodeAddress(address: string): Promise<GeocodeResult | null> {
    this.logger.log('Geocode address', { address });

    if (!this.mapsApiKey) {
      this.logger.warn('Maps API key not configured, returning null');
      return null;
    }

    if (this.mapsProvider === 'google') {
      return this.googleGeocode(address);
    } else if (this.mapsProvider === 'mapbox') {
      return this.mapboxGeocode(address);
    }

    this.logger.warn(`Unsupported maps provider: ${this.mapsProvider}`);
    return null;
  }

  /**
   * Reverse Geocode
   *
   * Converts coordinates (lat, lng) to address string.
   */
  async reverseGeocode(lat: number, lng: number): Promise<string | null> {
    this.logger.log('Reverse geocode', { lat, lng });

    if (!this.mapsApiKey) {
      this.logger.warn('Maps API key not configured, returning null');
      return null;
    }

    if (this.mapsProvider === 'google') {
      return this.googleReverseGeocode(lat, lng);
    } else if (this.mapsProvider === 'mapbox') {
      return this.mapboxReverseGeocode(lat, lng);
    }

    this.logger.warn(`Unsupported maps provider: ${this.mapsProvider}`);
    return null;
  }

  /**
   * Calculate Distance
   *
   * Calculates distance and duration between two points.
   * Uses Distance Matrix API if available, otherwise falls back to Haversine.
   */
  async calculateDistance(
    pickup: { lat: number; lng: number },
    dropoff: { lat: number; lng: number },
  ): Promise<DistanceMatrixResult> {
    this.logger.log('Calculate distance', { pickup, dropoff });

    if (!this.mapsApiKey) {
      this.logger.warn('Maps API key not configured, using Haversine fallback');
      return this.calculateDistanceHaversine(pickup, dropoff);
    }

    try {
      if (this.mapsProvider === 'google') {
        return await this.googleDistanceMatrix(pickup, dropoff);
      } else if (this.mapsProvider === 'mapbox') {
        return await this.mapboxDistanceMatrix(pickup, dropoff);
      }
    } catch (error) {
      this.logger.error(
        'Maps API error, falling back to Haversine',
        error instanceof Error ? error.stack : String(error),
        { pickup, dropoff },
      );
    }

    // Fallback to Haversine
    return this.calculateDistanceHaversine(pickup, dropoff);
  }

  // ========================================
  // Google Maps API Implementation
  // ========================================

  private async googleAutocomplete(
    input: string,
    options?: {
      location?: { lat: number; lng: number };
      radius?: number;
      language?: string;
    },
  ): Promise<PlaceAutocompleteResult[]> {
    try {
      const params = new URLSearchParams({
        input,
        key: this.mapsApiKey!,
        language: options?.language || 'ar',
      });

      if (options?.location) {
        params.append('location', `${options.location.lat},${options.location.lng}`);
        if (options.radius) {
          params.append('radius', options.radius.toString());
        }
      }

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.mapsApiUrl}/place/autocomplete/json?${params.toString()}`,
          { timeout: this.mapsTimeout },
        ),
      );

      if (response.data.status === 'OK' && Array.isArray(response.data.predictions)) {
        return response.data.predictions.map((prediction: any) => ({
          placeId: prediction.place_id,
          description: prediction.description,
          mainText: prediction.structured_formatting?.main_text || prediction.description,
          secondaryText: prediction.structured_formatting?.secondary_text,
          types: prediction.types,
        }));
      }

      this.logger.warn('Google Autocomplete API returned non-OK status', {
        status: response.data.status,
        errorMessage: response.data.error_message,
      });
      return [];
    } catch (error) {
      this.logger.error(
        'Google Autocomplete API error',
        error instanceof Error ? error.stack : String(error),
        { input },
      );
      return [];
    }
  }

  private async googleGeocode(address: string): Promise<GeocodeResult | null> {
    try {
      const params = new URLSearchParams({
        address,
        key: this.mapsApiKey!,
      });

      const response = await firstValueFrom(
        this.httpService.get(`${this.mapsApiUrl}/geocode/json?${params.toString()}`, {
          timeout: this.mapsTimeout,
        }),
      );

      if (response.data.status === 'OK' && response.data.results?.length > 0) {
        const result = response.data.results[0];
        const location = result.geometry.location;
        return {
          lat: location.lat,
          lng: location.lng,
          formattedAddress: result.formatted_address,
          placeId: result.place_id,
        };
      }

      this.logger.warn('Google Geocode API returned no results', {
        status: response.data.status,
        address,
      });
      return null;
    } catch (error) {
      this.logger.error(
        'Google Geocode API error',
        error instanceof Error ? error.stack : String(error),
        { address },
      );
      return null;
    }
  }

  private async googleReverseGeocode(lat: number, lng: number): Promise<string | null> {
    try {
      const params = new URLSearchParams({
        latlng: `${lat},${lng}`,
        key: this.mapsApiKey!,
        language: 'ar',
      });

      const response = await firstValueFrom(
        this.httpService.get(`${this.mapsApiUrl}/geocode/json?${params.toString()}`, {
          timeout: this.mapsTimeout,
        }),
      );

      if (response.data.status === 'OK' && response.data.results?.length > 0) {
        return response.data.results[0].formatted_address;
      }

      this.logger.warn('Google Reverse Geocode API returned no results', {
        status: response.data.status,
        lat,
        lng,
      });
      return null;
    } catch (error) {
      this.logger.error(
        'Google Reverse Geocode API error',
        error instanceof Error ? error.stack : String(error),
        { lat, lng },
      );
      return null;
    }
  }

  private async googleDistanceMatrix(
    pickup: { lat: number; lng: number },
    dropoff: { lat: number; lng: number },
  ): Promise<DistanceMatrixResult> {
    try {
      const params = new URLSearchParams({
        origins: `${pickup.lat},${pickup.lng}`,
        destinations: `${dropoff.lat},${dropoff.lng}`,
        key: this.mapsApiKey!,
        units: 'metric',
      });

      const response = await firstValueFrom(
        this.httpService.get(`${this.mapsApiUrl}/distancematrix/json?${params.toString()}`, {
          timeout: this.mapsTimeout,
        }),
      );

      if (
        response.data.status === 'OK' &&
        response.data.rows?.[0]?.elements?.[0]?.status === 'OK'
      ) {
        const element = response.data.rows[0].elements[0];
        return {
          distanceKm: element.distance.value / 1000, // Convert meters to km
          durationMinutes: element.duration.value / 60, // Convert seconds to minutes
          distanceMeters: element.distance.value,
          durationSeconds: element.duration.value,
        };
      }

      this.logger.warn('Google Distance Matrix API returned non-OK status', {
        status: response.data.status,
        elementStatus: response.data.rows?.[0]?.elements?.[0]?.status,
      });
      throw new Error('Distance Matrix API returned non-OK status');
    } catch (error) {
      this.logger.error(
        'Google Distance Matrix API error',
        error instanceof Error ? error.stack : String(error),
        { pickup, dropoff },
      );
      throw error;
    }
  }

  // ========================================
  // Mapbox API Implementation (Placeholder)
  // ========================================

  private async mapboxAutocomplete(
    input: string,
    options?: {
      location?: { lat: number; lng: number };
      radius?: number;
      language?: string;
    },
  ): Promise<PlaceAutocompleteResult[]> {
    // TODO: Implement Mapbox autocomplete
    this.logger.warn('Mapbox autocomplete not yet implemented');
    return [];
  }

  private async mapboxGeocode(address: string): Promise<GeocodeResult | null> {
    // TODO: Implement Mapbox geocoding
    this.logger.warn('Mapbox geocoding not yet implemented');
    return null;
  }

  private async mapboxReverseGeocode(lat: number, lng: number): Promise<string | null> {
    // TODO: Implement Mapbox reverse geocoding
    this.logger.warn('Mapbox reverse geocoding not yet implemented');
    return null;
  }

  private async mapboxDistanceMatrix(
    pickup: { lat: number; lng: number },
    dropoff: { lat: number; lng: number },
  ): Promise<DistanceMatrixResult> {
    // TODO: Implement Mapbox distance matrix
    this.logger.warn('Mapbox distance matrix not yet implemented');
    throw new Error('Mapbox distance matrix not yet implemented');
  }

  // ========================================
  // Haversine Fallback
  // ========================================

  private calculateDistanceHaversine(
    pickup: { lat: number; lng: number },
    dropoff: { lat: number; lng: number },
  ): DistanceMatrixResult {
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
      distanceMeters: Math.round(distanceKm * 1000),
      durationSeconds: Math.round(distanceKm * 2 * 60),
    };
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}
