import { colors } from '../../../lib/tokens';

/**
 * WLT (Wallet & Ledger) Types
 */

export type TransactionType = 'credit' | 'debit';
export type TransactionStatus =
  | 'pending'
  | 'completed'
  | 'failed'
  | 'cancelled';
export type PaymentMethodType = 'card' | 'bank_account' | 'wallet' | 'cash';
export type PaymentIntentStatus =
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'requires_action';

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  availableBalance: number;
  pendingBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  status: TransactionStatus;
  description: string;
  descriptionAr: string;
  reference?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  name: string;
  nameAr: string;
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface PaymentIntent {
  id: string;
  orderId?: string;
  serviceCode?: string;
  amount: number;
  currency: string;
  status: PaymentIntentStatus;
  paymentMethodId?: string;
  paymentMethod?: PaymentMethod;
  clientSecret?: string;
  requiresAction: boolean;
  actionData?: {
    type: string;
    url?: string;
    data?: any;
  };
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentIntentRequest {
  orderId?: string;
  serviceCode?: string;
  amount: number;
  currency: string;
  paymentMethodId?: string;
  metadata?: Record<string, any>;
}

export interface ConfirmPaymentIntentRequest {
  paymentMethodId?: string;
  actionData?: any;
}
