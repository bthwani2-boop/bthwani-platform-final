/**
 * SND Domain Types
 *
 * Domain-level types and interfaces for the SND service.
 */

export enum RequestType {
  // INSTANT removed - migrated to DSH Thwani as "ثواني" category
  SPECIALIZED = 'specialized',
}

export enum RequestStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum RoutingType {
  // CAPTAIN removed - migrated to DSH Thwani as "ثواني" category
  SPECIALIZED = 'specialized',
  MANUAL = 'manual',
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface PricingResult {
  estimated_fare_yer: number;
  estimated_distance_km: number;
}

// ProofCloseCode interface removed - migrated to DSH Thwani as "ثواني" category
