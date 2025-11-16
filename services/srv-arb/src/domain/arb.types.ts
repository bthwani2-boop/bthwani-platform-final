/**
 * ARB Domain Types
 *
 * Domain-level types and interfaces for the ARB service.
 */

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  DISPUTED = 'disputed',
}

export enum EscrowStatus {
  PENDING = 'pending',
  HELD = 'held',
  RELEASED = 'released',
  FORFEITED = 'forfeited',
  REFUNDED = 'refunded',
}

export enum OfferStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

export interface MoneyValue {
  amount: string; // Amount in minor units
  currency: string; // ISO-4217 currency code
}

export interface EscrowDetails {
  amount: MoneyValue;
  holdUntil?: Date;
  releaseConditions?: string[];
}

