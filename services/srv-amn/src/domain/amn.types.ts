/**
 * AMN Domain Types
 *
 * Domain-level types and interfaces for the AMN service.
 */

/**
 * AMN Trip Status Enum
 * 
 * State machine:
 * PENDING -> SEARCHING -> ACCEPTED -> ARRIVED -> ONBOARD -> IN_TRIP -> COMPLETED
 * PENDING -> CANCELLED
 * Any state -> SOS -> (resolved) -> previous state or COMPLETED
 * Any state -> DISPUTED (admin intervention)
 */
export enum TripStatus {
  PENDING = 'PENDING',
  SEARCHING = 'SEARCHING', // Searching for captain
  ACCEPTED = 'ACCEPTED', // Captain accepted (was ASSIGNED)
  ARRIVED = 'ARRIVED', // Captain arrived at pickup
  ONBOARD = 'ONBOARD', // Passenger onboard, trip starting
  IN_TRIP = 'IN_TRIP', // Trip in progress (was STARTED)
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  DISPUTED = 'DISPUTED', // Dispute raised, admin intervention
  SOS = 'SOS', // Emergency situation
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

