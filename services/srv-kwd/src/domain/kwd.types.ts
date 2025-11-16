/**
 * KWD Domain Types
 *
 * Domain-level types and interfaces for the KWD service.
 */

export enum ListingStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

export enum ModerationAction {
  APPROVE = 'approve',
  REJECT = 'reject',
  FLAG = 'flag',
}

export interface Location {
  city?: string;
  district?: string;
  coordinates?: {
    lat: number;
    lon: number;
  };
}

export interface RankingScore {
  sponsored: number;
  freshness: number;
  proximity: number;
  textScore: number;
  total: number;
}

