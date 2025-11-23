import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import { Wallet, Transaction, Settlement, FinanceOverview } from '../../types/wlt';
import { PaginatedResponse } from '../../types';
import { colors } from '../../../lib/tokens';


class WltService {
  // Wallet
  async getWallet(): Promise<Wallet> {
    return apiClient.get(API_ENDPOINTS.WLT.WALLET);
  }

  async getBalance(): Promise<{ balance: number; currency: string }> {
    return apiClient.get(API_ENDPOINTS.WLT.BALANCE);
  }

  // Transactions
  async getTransactions(page = 1, limit = 20): Promise<PaginatedResponse<Transaction>> {
    return apiClient.get(API_ENDPOINTS.WLT.TRANSACTIONS, {
      params: { page, limit },
    });
  }

  // Finance Overview
  async getFinanceOverview(): Promise<FinanceOverview> {
    return apiClient.get(API_ENDPOINTS.PARTNER.STATS);
  }

  // Settlements
  async getSettlements(page = 1, limit = 20): Promise<PaginatedResponse<Settlement>> {
    return apiClient.get(API_ENDPOINTS.WLT.SETTLEMENTS, {
      params: { page, limit },
    });
  }

  async getSettlementDetails(settlementId: string): Promise<Settlement> {
    return apiClient.get(API_ENDPOINTS.WLT.SETTLEMENT_DETAILS(settlementId));
  }
}

export const wltService = new WltService();
