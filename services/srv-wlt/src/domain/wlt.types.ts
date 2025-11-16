/**
 * WLT Domain Types
 *
 * Domain-level types and interfaces for the WLT service.
 */

export enum AccountType {
  USER = 'user',
  PARTNER = 'partner',
  CAPTAIN = 'captain',
  SYSTEM = 'system',
}

export enum JournalEntryType {
  DEBIT = 'debit',
  CREDIT = 'credit',
}

export enum HoldStatus {
  PENDING = 'pending',
  HELD = 'held',
  RELEASED = 'released',
  FORFEITED = 'forfeited',
}

export enum SettlementStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export interface MoneyValue {
  amount: string; // Amount in minor units
  currency: string; // ISO-4217 currency code
}

export interface Transaction {
  id: string;
  accountId: string;
  amount: MoneyValue;
  type: JournalEntryType;
  reference: string;
  metadata?: Record<string, unknown>;
}

