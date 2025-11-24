/**
 * WLT Feature Module
 * المحفظة الرقمية
 * 
 * هذا الـ module يجمع كل ما يتعلق بـ WLT في مكان واحد
 */

// Types
export * from '../../types/wlt';

// Store
export { useWltStore } from '../../store/wltStore';

// Hooks (React Query)
export * from '../../hooks/queries/useWltQueries';

// Service
export { wltService } from '../../services/wlt/wltService';

// Constants
export const WLT_CONFIG = {
  /** العملة الافتراضية */
  DEFAULT_CURRENCY: 'YER',
  /** رمز العملة */
  CURRENCY_SYMBOL: 'ر.ي',
  /** الحد الأدنى للسحب */
  MIN_WITHDRAWAL: 5000,
  /** الحد الأقصى للسحب اليومي */
  MAX_DAILY_WITHDRAWAL: 500000,
  /** فترة تحديث الرصيد (مللي ثانية) */
  BALANCE_REFETCH_INTERVAL: 60000,
} as const;

// Transaction Types
export const WLT_TRANSACTION_TYPES = {
  CREDIT: 'credit',
  DEBIT: 'debit',
  TRANSFER: 'transfer',
  REFUND: 'refund',
  WITHDRAWAL: 'withdrawal',
  DEPOSIT: 'deposit',
} as const;

// Transaction Status
export const WLT_TRANSACTION_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
} as const;

// Payment Methods
export const WLT_PAYMENT_METHODS = {
  CASH: 'cash',
  WALLET: 'wallet',
  CARD: 'card',
  BANK_TRANSFER: 'bank_transfer',
} as const;

// Helpers
export const formatCurrency = (
  amount: number,
  currency = WLT_CONFIG.CURRENCY_SYMBOL,
  locale = 'ar-YE'
): string => {
  return `${amount.toLocaleString(locale)} ${currency}`;
};

export const getTransactionIcon = (type: string): string => {
  const icons: Record<string, string> = {
    [WLT_TRANSACTION_TYPES.CREDIT]: '💰',
    [WLT_TRANSACTION_TYPES.DEBIT]: '💸',
    [WLT_TRANSACTION_TYPES.TRANSFER]: '🔄',
    [WLT_TRANSACTION_TYPES.REFUND]: '↩️',
    [WLT_TRANSACTION_TYPES.WITHDRAWAL]: '🏧',
    [WLT_TRANSACTION_TYPES.DEPOSIT]: '📥',
  };
  return icons[type] || '💳';
};

export const getTransactionColor = (type: string): string => {
  const colors: Record<string, string> = {
    [WLT_TRANSACTION_TYPES.CREDIT]: '#10B981', // green
    [WLT_TRANSACTION_TYPES.DEBIT]: '#EF4444', // red
    [WLT_TRANSACTION_TYPES.TRANSFER]: '#3B82F6', // blue
    [WLT_TRANSACTION_TYPES.REFUND]: '#F59E0B', // amber
    [WLT_TRANSACTION_TYPES.WITHDRAWAL]: '#8B5CF6', // purple
    [WLT_TRANSACTION_TYPES.DEPOSIT]: '#10B981', // green
  };
  return colors[type] || '#6B7280';
};

export const isPositiveTransaction = (type: string): boolean => {
  return [
    WLT_TRANSACTION_TYPES.CREDIT,
    WLT_TRANSACTION_TYPES.REFUND,
    WLT_TRANSACTION_TYPES.DEPOSIT,
  ].includes(type as any);
};

export const formatTransactionAmount = (amount: number, type: string): string => {
  const prefix = isPositiveTransaction(type) ? '+' : '-';
  return `${prefix}${formatCurrency(Math.abs(amount))}`;
};

