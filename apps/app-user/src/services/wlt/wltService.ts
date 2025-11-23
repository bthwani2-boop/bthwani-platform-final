import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import {
import { colors } from '../../../lib/tokens';

  Wallet,
  WalletTransaction,
  PaymentMethod,
  PaymentIntent,
  CreatePaymentIntentRequest,
  ConfirmPaymentIntentRequest,
} from '../../types/wlt';

class WltService {
  // Wallet
  async getWallet(): Promise<Wallet> {
    return apiClient.get(API_ENDPOINTS.WLT.WALLET);
  }

  async getBalance(): Promise<number> {
    const response = await apiClient.get<{ balance: number } | number>(
      API_ENDPOINTS.WLT.BALANCE,
    );
    if (typeof response === 'object' && 'balance' in response) {
      return response.balance;
    }
    return response as number;
  }

  // Transactions
  async getTransactions(page = 1, limit = 20): Promise<WalletTransaction[]> {
    return apiClient.get(API_ENDPOINTS.WLT.TRANSACTIONS, {
      params: { page, limit },
    });
  }

  // Payment Methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    return apiClient.get(API_ENDPOINTS.WLT.PAYMENT_METHODS);
  }

  async addPaymentMethod(
    method: Partial<PaymentMethod>,
  ): Promise<PaymentMethod> {
    return apiClient.post(API_ENDPOINTS.WLT.PAYMENT_METHODS, method);
  }

  async removePaymentMethod(methodId: string): Promise<void> {
    return apiClient.delete(`${API_ENDPOINTS.WLT.PAYMENT_METHODS}/${methodId}`);
  }

  async setDefaultPaymentMethod(methodId: string): Promise<void> {
    return apiClient.post(
      `${API_ENDPOINTS.WLT.PAYMENT_METHODS}/${methodId}/set-default`,
    );
  }

  // Payment Intents
  async createPaymentIntent(
    request: CreatePaymentIntentRequest,
  ): Promise<PaymentIntent> {
    return apiClient.post(API_ENDPOINTS.WLT.INTENTS, request);
  }

  async getPaymentIntent(intentId: string): Promise<PaymentIntent> {
    return apiClient.get(API_ENDPOINTS.WLT.INTENT_DETAILS(intentId));
  }

  async confirmPaymentIntent(
    intentId: string,
    request: ConfirmPaymentIntentRequest,
  ): Promise<PaymentIntent> {
    return apiClient.post(API_ENDPOINTS.WLT.INTENT_CONFIRM(intentId), request);
  }
}

export const wltService = new WltService();
