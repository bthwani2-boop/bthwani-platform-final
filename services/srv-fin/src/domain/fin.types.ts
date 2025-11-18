/**
 * FIN Service Domain Types
 */

export enum LedgerAccountType {
  ASSET = 'asset',
  LIABILITY = 'liability',
  EQUITY = 'equity',
  REVENUE = 'revenue',
  EXPENSE = 'expense',
  CONTRA_ASSET = 'contra_asset',
  OFF_BALANCE = 'off_balance',
}

export enum JournalEntryStatus {
  DRAFT = 'draft',
  POSTED = 'posted',
  REVERSED = 'reversed',
}

export enum JournalEntrySource {
  DSH = 'DSH',
  AMN = 'AMN',
  KNZ = 'KNZ',
  WLT = 'WLT',
  PAYROLL = 'Payroll',
  ASSET = 'Asset',
  MANUAL = 'Manual',
  RECONCILIATION = 'Reconciliation',
}

export enum PartyType {
  VENDOR = 'vendor',
  CAPTAIN = 'captain',
  EMPLOYEE = 'employee',
  BANK = 'bank',
  PROVIDER = 'provider',
  CUSTOMER = 'customer',
}

export enum BankTransferStatus {
  PENDING = 'pending',
  PROCESSED = 'processed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export interface DimensionTags {
  service?: string;
  city?: string;
  zone?: string;
  partner_id?: string;
  captain_id?: string;
  employee_id?: string;
  [key: string]: string | undefined;
}

