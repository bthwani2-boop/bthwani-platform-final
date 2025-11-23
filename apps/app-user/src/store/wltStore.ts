import { create } from 'zustand';
import {
  Wallet,
  WalletTransaction,
  PaymentMethod,
  PaymentIntent,
  PaymentIntentStatus,
  CreatePaymentIntentRequest,
  ConfirmPaymentIntentRequest,
} from '../types/wlt';
import { wltService } from '../services/wlt/wltService';
import { colors } from '../../../lib/tokens';


interface WltState {
  // Wallet
  wallet: Wallet | null;
  walletLoading: boolean;
  walletError: string | null;

  // Transactions
  transactions: WalletTransaction[];
  transactionsLoading: boolean;
  transactionsError: string | null;

  // Payment Methods
  paymentMethods: PaymentMethod[];
  paymentMethodsLoading: boolean;

  // Payment Intents
  paymentIntents: PaymentIntent[];
  selectedPaymentIntent: PaymentIntent | null;
  paymentIntentsLoading: boolean;
  paymentIntentsError: string | null;

  // Actions - Wallet
  fetchWallet: () => Promise<void>;
  fetchBalance: () => Promise<number>;

  // Transactions
  fetchTransactions: (page?: number, limit?: number) => Promise<void>;

  // Payment Methods
  fetchPaymentMethods: () => Promise<void>;
  addPaymentMethod: (method: Partial<PaymentMethod>) => Promise<PaymentMethod>;
  removePaymentMethod: (methodId: string) => Promise<void>;
  setDefaultPaymentMethod: (methodId: string) => Promise<void>;

  // Payment Intents
  createPaymentIntent: (
    request: CreatePaymentIntentRequest,
  ) => Promise<PaymentIntent>;
  fetchPaymentIntent: (intentId: string) => Promise<void>;
  confirmPaymentIntent: (
    intentId: string,
    request: ConfirmPaymentIntentRequest,
  ) => Promise<PaymentIntent>;
  pollPaymentStatus: (intentId: string) => Promise<PaymentIntentStatus>;

  // Utils
  clearError: () => void;
}

export const useWltStore = create<WltState>((set, get) => ({
  // Initial state
  wallet: null,
  walletLoading: false,
  walletError: null,

  transactions: [],
  transactionsLoading: false,
  transactionsError: null,

  paymentMethods: [],
  paymentMethodsLoading: false,

  paymentIntents: [],
  selectedPaymentIntent: null,
  paymentIntentsLoading: false,
  paymentIntentsError: null,

  // Wallet
  fetchWallet: async () => {
    set({ walletLoading: true, walletError: null });
    try {
      const wallet = await wltService.getWallet();
      set({
        wallet,
        walletLoading: false,
      });
    } catch (error: any) {
      set({
        walletLoading: false,
        walletError: error.message || 'فشل تحميل المحفظة',
      });
    }
  },

  fetchBalance: async () => {
    try {
      const balance = await wltService.getBalance();
      // Update wallet balance if wallet exists
      const wallet = get().wallet;
      if (wallet) {
        set({
          wallet: { ...wallet, balance, availableBalance: balance },
        });
      }
      return balance;
    } catch (error: any) {
      console.error('Balance error:', error);
      throw error;
    }
  },

  // Transactions
  fetchTransactions: async (page = 1, limit = 20) => {
    set({ transactionsLoading: true, transactionsError: null });
    try {
      const transactions = await wltService.getTransactions(page, limit);
      set({
        transactions:
          page === 1 ? transactions : [...get().transactions, ...transactions],
        transactionsLoading: false,
      });
    } catch (error: any) {
      set({
        transactionsLoading: false,
        transactionsError: error.message || 'فشل تحميل الحركات',
      });
    }
  },

  // Payment Methods
  fetchPaymentMethods: async () => {
    set({ paymentMethodsLoading: true });
    try {
      const methods = await wltService.getPaymentMethods();
      set({
        paymentMethods: methods,
        paymentMethodsLoading: false,
      });
    } catch (error: any) {
      set({ paymentMethodsLoading: false });
      console.error('Payment methods error:', error);
    }
  },

  addPaymentMethod: async (method: Partial<PaymentMethod>) => {
    try {
      const newMethod = await wltService.addPaymentMethod(method);
      set({
        paymentMethods: [...get().paymentMethods, newMethod],
      });
      return newMethod;
    } catch (error: any) {
      console.error('Add payment method error:', error);
      throw error;
    }
  },

  removePaymentMethod: async (methodId: string) => {
    try {
      await wltService.removePaymentMethod(methodId);
      set({
        paymentMethods: get().paymentMethods.filter(m => m.id !== methodId),
      });
    } catch (error: any) {
      console.error('Remove payment method error:', error);
      throw error;
    }
  },

  setDefaultPaymentMethod: async (methodId: string) => {
    try {
      await wltService.setDefaultPaymentMethod(methodId);
      set({
        paymentMethods: get().paymentMethods.map(m => ({
          ...m,
          isDefault: m.id === methodId,
        })),
      });
    } catch (error: any) {
      console.error('Set default payment method error:', error);
      throw error;
    }
  },

  // Payment Intents
  createPaymentIntent: async (request: CreatePaymentIntentRequest) => {
    set({ paymentIntentsLoading: true, paymentIntentsError: null });
    try {
      const intent = await wltService.createPaymentIntent(request);
      set({
        paymentIntents: [intent, ...get().paymentIntents],
        selectedPaymentIntent: intent,
        paymentIntentsLoading: false,
      });
      return intent;
    } catch (error: any) {
      set({
        paymentIntentsLoading: false,
        paymentIntentsError: error.message || 'فشل إنشاء نية الدفع',
      });
      throw error;
    }
  },

  fetchPaymentIntent: async (intentId: string) => {
    set({ paymentIntentsLoading: true, paymentIntentsError: null });
    try {
      const intent = await wltService.getPaymentIntent(intentId);
      set({
        selectedPaymentIntent: intent,
        paymentIntentsLoading: false,
      });
    } catch (error: any) {
      set({
        paymentIntentsLoading: false,
        paymentIntentsError: error.message || 'فشل تحميل نية الدفع',
      });
    }
  },

  confirmPaymentIntent: async (
    intentId: string,
    request: ConfirmPaymentIntentRequest,
  ) => {
    set({ paymentIntentsLoading: true, paymentIntentsError: null });
    try {
      const intent = await wltService.confirmPaymentIntent(intentId, request);
      set({
        selectedPaymentIntent: intent,
        paymentIntents: get().paymentIntents.map(i =>
          i.id === intentId ? intent : i,
        ),
        paymentIntentsLoading: false,
      });
      return intent;
    } catch (error: any) {
      set({
        paymentIntentsLoading: false,
        paymentIntentsError: error.message || 'فشل تأكيد الدفع',
      });
      throw error;
    }
  },

  pollPaymentStatus: async (intentId: string): Promise<PaymentIntentStatus> => {
    try {
      const intent = await wltService.getPaymentIntent(intentId);
      set({
        selectedPaymentIntent: intent,
        paymentIntents: get().paymentIntents.map(i =>
          i.id === intentId ? intent : i,
        ),
      });
      return intent.status;
    } catch (error: any) {
      console.error('Poll payment status error:', error);
      throw error;
    }
  },

  // Utils
  clearError: () => {
    set({
      walletError: null,
      transactionsError: null,
      paymentIntentsError: null,
    });
  },
}));
