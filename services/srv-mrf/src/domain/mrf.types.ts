/**
 * MRF Domain Types
 *
 * Domain-level types and interfaces for the MRF service.
 */

export enum ReportType {
  LOST = 'lost',
  FOUND = 'found',
}

export enum ReportStatus {
  PENDING = 'pending',
  MATCHED = 'matched',
  CLAIMED = 'claimed',
  RECOVERED = 'recovered',
  CLOSED = 'closed',
  EXPIRED = 'expired',
}

export enum MatchStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  EXPIRED = 'expired',
}

export enum ClaimStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface GeoLocation {
  lat: number;
  lng: number;
  address?: string;
  city?: string;
  district?: string;
}

export interface MatchingCriteria {
  description?: string;
  location?: GeoLocation;
  date?: Date;
}

export interface MatchingResult {
  similarityScore: number;
  distanceKm?: number;
  matchId: string;
}

