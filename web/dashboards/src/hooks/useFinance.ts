/**
 * Finance Dashboard Hooks
 * Hooks for DASH-FIN: ledger, settlements, payouts, journal entries, parties
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPatch, apiPut } from '@/lib/api-client';

// ========================================
// Types & Interfaces
// ========================================

export interface FinanceStats {
  totalRevenue: {
    amount: string;
    currency: string;
  };
  netProfit: {
    amount: string;
    currency: string;
  };
  walletBalance: {
    amount: string;
    currency: string;
  };
  pendingSettlements: {
    amount: string;
    currency: string;
  };
  revenueByService?: Array<{
    service: string;
    revenue: number;
    percentage: number;
  }>;
}

export interface LedgerAccount {
  id: string;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  parent_id?: string;
  balance?: {
    amount: string;
    currency: string;
  };
  created_at: string;
  updated_at: string;
}

export interface LedgerAccountList {
  accounts: LedgerAccount[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface ChartOfAccounts {
  id: string;
  code: string;
  name: string;
  type: string;
  children?: ChartOfAccounts[];
  balance?: {
    amount: string;
    currency: string;
  };
}

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  status: 'draft' | 'posted' | 'reversed';
  entries: Array<{
    account_id: string;
    account_code: string;
    account_name: string;
    debit?: {
      amount: string;
      currency: string;
    };
    credit?: {
      amount: string;
      currency: string;
    };
  }>;
  created_at: string;
  updated_at: string;
  posted_at?: string;
}

export interface JournalEntryList {
  entries: JournalEntry[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Party {
  id: string;
  name: string;
  type: 'customer' | 'supplier' | 'partner' | 'employee' | 'other';
  contact_info?: {
    email?: string;
    phone?: string;
    address?: string;
  };
  balance?: {
    amount: string;
    currency: string;
  };
  created_at: string;
  updated_at: string;
}

export interface PartyList {
  parties: Party[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Settlement {
  id: string;
  batch_id?: string;
  recipient_id: string;
  recipient_name: string;
  recipient_type: 'captain' | 'partner' | 'employee' | 'other';
  amount: {
    amount: string;
    currency: string;
  };
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  due_date: string;
  created_at: string;
  updated_at: string;
  processed_at?: string;
  payment_method?: string;
  reference?: string;
}

export interface SettlementList {
  settlements: Settlement[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Payout {
  id: string;
  recipient_id: string;
  recipient_name: string;
  recipient_type: 'captain' | 'partner' | 'employee';
  amount: {
    amount: string;
    currency: string;
  };
  status: 'pending' | 'queued' | 'processing' | 'completed' | 'failed';
  payment_method: 'bank_transfer' | 'wallet' | 'cash';
  bank_account?: {
    bank_name: string;
    account_number: string;
    iban?: string;
  };
  created_at: string;
  updated_at: string;
  processed_at?: string;
  reference?: string;
}

export interface PayoutList {
  payouts: Payout[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface LedgerEntry {
  id: string;
  date: string;
  account_id: string;
  account_code: string;
  account_name: string;
  journal_entry_id?: string;
  description: string;
  debit?: {
    amount: string;
    currency: string;
  };
  credit?: {
    amount: string;
    currency: string;
  };
  balance?: {
    amount: string;
    currency: string;
  };
  created_at: string;
}

export interface LedgerEntryList {
  entries: LedgerEntry[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

// ========================================
// Hooks
// ========================================

/**
 * Hook to get finance statistics
 */
export function useFinanceStats(dateFrom?: string, dateTo?: string) {
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (dateFrom) params.append('dateFrom', dateFrom);
        if (dateTo) params.append('dateTo', dateTo);
        
        // TODO: Replace with actual endpoint when available
        // const url = `/api/fin/stats${params.toString() ? `?${params.toString()}` : ''}`;
        // const response = await apiGet<FinanceStats>(url);
        // setStats(response);
        
        // Fallback data
        setStats({
          totalRevenue: { amount: '1234567', currency: 'ILS' },
          netProfit: { amount: '234567', currency: 'ILS' },
          walletBalance: { amount: '567890', currency: 'ILS' },
          pendingSettlements: { amount: '45678', currency: 'ILS' },
          revenueByService: [
            { service: 'DSH', revenue: 456789, percentage: 37 },
            { service: 'KNZ', revenue: 234567, percentage: 19 },
            { service: 'AMN', revenue: 345678, percentage: 28 },
            { service: 'WLT', revenue: 123456, percentage: 10 },
            { service: 'Others', revenue: 74077, percentage: 6 },
          ],
        });
      } catch (err) {
        console.error('Failed to fetch finance stats:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [dateFrom, dateTo]);

  return { stats, loading, error };
}

/**
 * Hook to manage ledger accounts
 */
export function useLedgerAccounts() {
  const [accounts, setAccounts] = useState<LedgerAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAccounts = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    type?: string;
    parent_id?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.type) params.append('type', filters.type);
      if (filters?.parent_id) params.append('parent_id', filters.parent_id);
      
      const url = `/api/fin/ledger/accounts${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<LedgerAccountList>(url);
      setAccounts(response.accounts);
      return response;
    } catch (err) {
      console.error('Failed to fetch ledger accounts:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setAccounts([]);
      return { accounts: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const getAccount = useCallback(async (accountId: string) => {
    try {
      setError(null);
      const response = await apiGet<LedgerAccount>(`/api/fin/ledger/accounts/${accountId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const createAccount = useCallback(async (data: {
    code: string;
    name: string;
    type: string;
    parent_id?: string;
  }) => {
    try {
      setError(null);
      const response = await apiPost<LedgerAccount>('/api/fin/ledger/accounts', data);
      setAccounts((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    accounts,
    loading,
    error,
    fetchAccounts,
    getAccount,
    createAccount,
  };
}

/**
 * Hook to get chart of accounts tree
 */
export function useChartOfAccounts() {
  const [tree, setTree] = useState<ChartOfAccounts[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchTree() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<ChartOfAccounts[]>('/api/fin/ledger/accounts/tree');
        setTree(response);
      } catch (err) {
        console.error('Failed to fetch chart of accounts:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setTree([]);
      } finally {
        setLoading(false);
      }
    }

    fetchTree();
  }, []);

  return { tree, loading, error };
}

/**
 * Hook to manage journal entries
 */
export function useJournalEntries() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEntries = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.date_from) params.append('date_from', filters.date_from);
      if (filters?.date_to) params.append('date_to', filters.date_to);
      
      const url = `/api/fin/journal${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<JournalEntryList>(url);
      setEntries(response.entries);
      return response;
    } catch (err) {
      console.error('Failed to fetch journal entries:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setEntries([]);
      return { entries: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const getEntry = useCallback(async (entryId: string) => {
    try {
      setError(null);
      const response = await apiGet<JournalEntry>(`/api/fin/journal/${entryId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const createEntry = useCallback(async (data: {
    date: string;
    description: string;
    entries: Array<{
      account_id: string;
      debit?: { amount: string; currency: string };
      credit?: { amount: string; currency: string };
    }>;
  }) => {
    try {
      setError(null);
      const response = await apiPost<JournalEntry>('/api/fin/journal', data);
      setEntries((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const postEntry = useCallback(async (entryId: string) => {
    try {
      setError(null);
      const response = await apiPost<JournalEntry>(`/api/fin/journal/${entryId}`, {});
      setEntries((prev) => prev.map((e) => (e.id === entryId ? response : e)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const reverseEntry = useCallback(async (entryId: string) => {
    try {
      setError(null);
      const response = await apiPost<JournalEntry>(`/api/fin/journal/${entryId}/reverse`, {});
      setEntries((prev) => prev.map((e) => (e.id === entryId ? response : e)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    entries,
    loading,
    error,
    fetchEntries,
    getEntry,
    createEntry,
    postEntry,
    reverseEntry,
  };
}

/**
 * Hook to manage ledger entries
 */
export function useLedgerEntries() {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEntries = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    account_id?: string;
    date_from?: string;
    date_to?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.account_id) params.append('account_id', filters.account_id);
      if (filters?.date_from) params.append('date_from', filters.date_from);
      if (filters?.date_to) params.append('date_to', filters.date_to);
      
      const url = `/api/fin/ledger/entries${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<LedgerEntryList>(url);
      setEntries(response.entries);
      return response;
    } catch (err) {
      console.error('Failed to fetch ledger entries:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setEntries([]);
      return { entries: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    entries,
    loading,
    error,
    fetchEntries,
  };
}

/**
 * Hook to manage parties
 */
export function useParties() {
  const [parties, setParties] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchParties = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    type?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.type) params.append('type', filters.type);
      
      const url = `/api/fin/parties${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<PartyList>(url);
      setParties(response.parties);
      return response;
    } catch (err) {
      console.error('Failed to fetch parties:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setParties([]);
      return { parties: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchParties();
  }, [fetchParties]);

  const getParty = useCallback(async (partyId: string) => {
    try {
      setError(null);
      const response = await apiGet<Party>(`/api/fin/parties/${partyId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const createParty = useCallback(async (data: {
    name: string;
    type: string;
    contact_info?: {
      email?: string;
      phone?: string;
      address?: string;
    };
  }) => {
    try {
      setError(null);
      const response = await apiPost<Party>('/api/fin/parties', data);
      setParties((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    parties,
    loading,
    error,
    fetchParties,
    getParty,
    createParty,
  };
}

/**
 * Hook to manage settlements
 */
export function useSettlements() {
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSettlements = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    recipient_type?: string;
    date_from?: string;
    date_to?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.recipient_type) params.append('recipient_type', filters.recipient_type);
      if (filters?.date_from) params.append('date_from', filters.date_from);
      if (filters?.date_to) params.append('date_to', filters.date_to);
      
      const url = `/api/fin/settlements${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<SettlementList>(url);
      setSettlements(response.settlements);
      return response;
    } catch (err) {
      console.error('Failed to fetch settlements:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setSettlements([]);
      return { settlements: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettlements();
  }, [fetchSettlements]);

  const getSettlement = useCallback(async (settlementId: string) => {
    try {
      setError(null);
      const response = await apiGet<Settlement>(`/api/fin/settlements/${settlementId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const createSettlement = useCallback(async (data: {
    recipient_id: string;
    recipient_type: string;
    amount: { amount: string; currency: string };
    due_date: string;
  }) => {
    try {
      setError(null);
      const response = await apiPost<Settlement>('/api/fin/settlements', data);
      setSettlements((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const approveSettlement = useCallback(async (settlementId: string) => {
    try {
      setError(null);
      const response = await apiPost<Settlement>(`/api/fin/settlements/${settlementId}/approve`, {});
      setSettlements((prev) => prev.map((s) => (s.id === settlementId ? response : s)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    settlements,
    loading,
    error,
    fetchSettlements,
    getSettlement,
    createSettlement,
    approveSettlement,
  };
}

/**
 * Hook to manage payouts
 */
export function usePayouts() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchPayouts = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    recipient_type?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.recipient_type) params.append('recipient_type', filters.recipient_type);
      
      const url = `/api/fin/payouts${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<PayoutList>(url);
      setPayouts(response.payouts);
      return response;
    } catch (err) {
      console.error('Failed to fetch payouts:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setPayouts([]);
      return { payouts: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayouts();
  }, [fetchPayouts]);

  const getPayout = useCallback(async (payoutId: string) => {
    try {
      setError(null);
      const response = await apiGet<Payout>(`/api/fin/payouts/${payoutId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const createPayout = useCallback(async (data: {
    recipient_id: string;
    recipient_type: string;
    amount: { amount: string; currency: string };
    payment_method: string;
    bank_account?: {
      bank_name: string;
      account_number: string;
      iban?: string;
    };
  }) => {
    try {
      setError(null);
      const response = await apiPost<Payout>('/api/fin/payouts', data);
      setPayouts((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    payouts,
    loading,
    error,
    fetchPayouts,
    getPayout,
    createPayout,
  };
}

/**
 * Hook to export statements
 */
export function useExportStatements() {
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(false);

  const exportStatements = useCallback(async (data: {
    account_ids?: string[];
    date_from: string;
    date_to: string;
    format: 'pdf' | 'csv' | 'xlsx';
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiPost<{ job_id: string; download_url?: string }>('/api/fin/exports/statements', data);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    exportStatements,
  };
}

/**
 * Hook to run reconciliation
 */
export function useReconciliation() {
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(false);

  const runReconciliation = useCallback(async (data?: {
    account_ids?: string[];
    date_from?: string;
    date_to?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiPost<{ job_id: string; status: string }>('/api/fin/reconcile/run', data || {});
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    runReconciliation,
  };
}

