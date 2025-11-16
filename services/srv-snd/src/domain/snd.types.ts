/**
 * SND Domain Types
 *
 * Domain-level types and interfaces for the SND service.
 */

export enum RequestType {
  INSTANT = 'instant',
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
  CAPTAIN = 'captain',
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

export interface ProofCloseCode {
  code: string;
  expiresAt: Date;
}

