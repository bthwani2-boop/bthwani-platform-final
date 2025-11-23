import { colors } from '../../../lib/tokens';

/**
 * WLT (Wallet & Ledger) Types for Partner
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
  partnerId: string;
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

export interface FinanceOverview {
  sales: number;
  commissions: number;
  refunds: number;
  netPayable: number;
  currency: string;
  period: {
    start: string;
    end: string;
  };
  nextSettlement?: {
    date: string;
    estimatedAmount: number;
  };
}
