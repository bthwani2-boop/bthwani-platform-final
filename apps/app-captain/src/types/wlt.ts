import { colors } from '../../../lib/tokens';

/**
 * WLT (Wallet & Ledger) Types for Captain
 */

export interface Wallet {
  id: string;
  accountId: string;
  balance: number;
  currency: string;
  availableBalance: number;
  pendingBalance: number;
  onHoldBalance: number;
}

export interface Transaction {
  id: string;
  transactionRef: string;
  accountId: string;
  entryType: 'debit' | 'credit';
  category: string;
  amount: number;
  currency: string;
  description?: string;
  serviceRef?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface Settlement {
  id: string;
  batchId?: string;
  captainId: string;
  periodStart: string;
  periodEnd: string;
  totalAmount: number;
  currency: string;
  status: SettlementStatus;
  transactions: Transaction[];
  createdAt: string;
  approvedAt?: string;
  paidAt?: string;
}

export type SettlementStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'exported'
  | 'reconciled'
  | 'paid';

export interface Earnings {
  today: number;
  week: number;
  month: number;
  currency: string;
  totalEarnings: number;
  pendingEarnings: number;
  nextSettlement?: {
    date: string;
    estimatedAmount: number;
  };
}
