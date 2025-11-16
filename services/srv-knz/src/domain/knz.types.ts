/**
 * KNZ Domain Types
 *
 * Domain-level types and interfaces for the KNZ service.
 */

export enum ListingStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  ACTIVE = 'active',
  SOLD = 'sold',
  EXPIRED = 'expired',
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PAID = 'paid',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum AbuseReportStatus {
  PENDING = 'pending',
  REVIEWING = 'reviewing',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

export interface MoneyValue {
  amount: string; // Amount in minor units (e.g., fils)
  currency: string; // ISO-4217 currency code (default: YER)
}

export interface ListingLocation {
  city?: string;
  district?: string;
  coordinates?: {
    lat: number;
    lon: number;
  };
}

