/**
 * AMN Domain Types
 *
 * Domain-level types and interfaces for the AMN service.
 */

export enum TripStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  ARRIVED = 'ARRIVED',
  STARTED = 'STARTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  SOS = 'SOS',
}

export enum OfferStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface PricingResult {
  estimated_fare_yer: number;
  estimated_distance_km: number;
}

export interface TripRoute {
  pickup: GeoPoint;
  dropoff: GeoPoint;
  waypoints?: GeoPoint[];
}

