/**
 * ESF Domain Types
 *
 * Domain-level types and interfaces for the ESF service.
 */

export enum BloodType {
  A = 'A',
  B = 'B',
  AB = 'AB',
  O = 'O',
}

export enum RhFactor {
  POSITIVE = '+',
  NEGATIVE = '-',
}

export enum RequestStatus {
  PENDING = 'pending',
  MATCHED = 'matched',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  CLOSED = 'closed',
}

export enum MatchStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  EXPIRED = 'expired',
}

export interface Location {
  lat: number;
  lon: number;
  city?: string;
  district?: string;
  address?: string;
}

export interface DonorMatch {
  donorId: string;
  distanceKm?: number;
  matchScore?: number;
}

