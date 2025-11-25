/**
 * Support Dashboard Hooks
 * Hooks for DASH-SUPPORT: tickets, cases, account snapshots, chat audit
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPatch } from '@/lib/api-client';

// ========================================
// Types & Interfaces
// ========================================

export interface SupportStats {
  openTickets: number;
  pendingTickets: number;
  resolvedToday: number;
  avgResponseTime: string;
  activeChats: number;
  knowledgeBaseArticles: number;
}

export interface Ticket {
  id: string;
  subject: string;
  customer_id: string;
  customer_name?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assigned_to?: string;
  created_at: string;
  updated_at: string;
  last_message_at?: string;
}

export interface TicketList {
  tickets: Ticket[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Chat {
  id: string;
  ticket_id?: string;
  customer_id: string;
  customer_name?: string;
  agent_id?: string;
  agent_name?: string;
  status: 'active' | 'waiting' | 'closed';
  unread_count: number;
  last_message_at?: string;
  created_at: string;
}

export interface ChatList {
  chats: Chat[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  views: number;
  helpful_count: number;
  created_at: string;
  updated_at: string;
  author?: string;
}

export interface KnowledgeBaseArticleList {
  articles: KnowledgeBaseArticle[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface SupportCase {
  id: string;
  ticket_id?: string;
  customer_id: string;
  customer_name?: string;
  type: 'escalation' | 'complaint' | 'refund' | 'other';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigned_to?: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

export interface SupportCaseList {
  cases: SupportCase[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface QualityMetric {
  id: string;
  metric_name: string;
  value: number;
  target: number;
  period: string;
  trend: 'up' | 'down' | 'stable';
}

export interface AccountSnapshot {
  account_id: string;
  balance: {
    amount: string;
    currency: string;
  };
  transactions_count: number;
  last_transaction_date?: string;
  status: 'active' | 'suspended' | 'closed';
  created_at: string;
  updated_at: string;
}

// ========================================
// Hooks
// ========================================

/**
 * Hook to get account snapshot
 */
export function useAccountSnapshot(accountId: string) {
  const [snapshot, setSnapshot] = useState<AccountSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchSnapshot() {
      if (!accountId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<AccountSnapshot>(`/wallet/support/accounts/${accountId}/snapshot`);
        setSnapshot(response);
      } catch (err) {
        console.error('Failed to fetch account snapshot:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setSnapshot(null);
      } finally {
        setLoading(false);
      }
    }

    fetchSnapshot();
  }, [accountId]);

  return { snapshot, loading, error };
}

/**
 * Hook to get support statistics
 */
export function useSupportStats() {
  const [stats, setStats] = useState<SupportStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        // const response = await apiGet<SupportStats>('/api/support/stats');
        // setStats(response);
        
        // Fallback data
        setStats({
          openTickets: 45,
          pendingTickets: 23,
          resolvedToday: 67,
          avgResponseTime: '15 دقيقة',
          activeChats: 12,
          knowledgeBaseArticles: 156,
        });
      } catch (err) {
        console.error('Failed to fetch support stats:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setStats({
          openTickets: 0,
          pendingTickets: 0,
          resolvedToday: 0,
          avgResponseTime: '0',
          activeChats: 0,
          knowledgeBaseArticles: 0,
        });
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return { stats, loading, error };
}

/**
 * Hook to manage support tickets
 */
export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTickets = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    priority?: string;
    assigned_to?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.priority) params.append('priority', filters.priority);
      if (filters?.assigned_to) params.append('assigned_to', filters.assigned_to);
      
      const url = `/api/support/tickets${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<TicketList>(url);
      setTickets(response.tickets);
      return response;
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setTickets([]);
      return { tickets: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const getTicket = useCallback(async (ticketId: string) => {
    try {
      setError(null);
      const response = await apiGet<Ticket>(`/api/support/tickets/${ticketId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const updateTicket = useCallback(async (ticketId: string, data: Partial<Ticket>) => {
    try {
      setError(null);
      const response = await apiPatch<Ticket>(`/api/support/tickets/${ticketId}`, data);
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? response : t)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    tickets,
    loading,
    error,
    fetchTickets,
    getTicket,
    updateTicket,
  };
}

/**
 * Hook to manage support chats
 */
export function useChats() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchChats = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    agent_id?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.agent_id) params.append('agent_id', filters.agent_id);
      
      const url = `/api/support/chats${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<ChatList>(url);
      setChats(response.chats);
      return response;
    } catch (err) {
      console.error('Failed to fetch chats:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setChats([]);
      return { chats: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  return {
    chats,
    loading,
    error,
    fetchChats,
  };
}

/**
 * Hook to manage knowledge base articles
 */
export function useKnowledgeBaseArticles() {
  const [articles, setArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchArticles = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    category?: string;
    search?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.category) params.append('category', filters.category);
      if (filters?.search) params.append('search', filters.search);
      
      const url = `/api/support/knowledge-base/articles${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<KnowledgeBaseArticleList>(url);
      setArticles(response.articles);
      return response;
    } catch (err) {
      console.error('Failed to fetch knowledge base articles:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setArticles([]);
      return { articles: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const createArticle = useCallback(async (data: Omit<KnowledgeBaseArticle, 'id' | 'created_at' | 'updated_at' | 'views' | 'helpful_count'>) => {
    try {
      setError(null);
      const response = await apiPost<KnowledgeBaseArticle>('/api/support/knowledge-base/articles', data);
      setArticles((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    articles,
    loading,
    error,
    fetchArticles,
    createArticle,
  };
}

/**
 * Hook to manage support cases
 */
export function useSupportCases() {
  const [cases, setCases] = useState<SupportCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchCases = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    type?: string;
    priority?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.type) params.append('type', filters.type);
      if (filters?.priority) params.append('priority', filters.priority);
      
      const url = `/api/support/cases${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<SupportCaseList>(url);
      setCases(response.cases);
      return response;
    } catch (err) {
      console.error('Failed to fetch support cases:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setCases([]);
      return { cases: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  return {
    cases,
    loading,
    error,
    fetchCases,
  };
}

/**
 * Hook to get quality metrics
 */
export function useQualityMetrics() {
  const [metrics, setMetrics] = useState<QualityMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        // const response = await apiGet<QualityMetric[]>('/api/support/quality/metrics');
        // setMetrics(response);
        
        // Fallback data
        setMetrics([
          { id: '1', metric_name: 'Customer Satisfaction', value: 4.5, target: 4.0, period: 'month', trend: 'up' },
          { id: '2', metric_name: 'First Response Time', value: 12, target: 15, period: 'month', trend: 'up' },
          { id: '3', metric_name: 'Resolution Rate', value: 85, target: 80, period: 'month', trend: 'up' },
        ]);
      } catch (err) {
        console.error('Failed to fetch quality metrics:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setMetrics([]);
      } finally {
        setLoading(false);
      }
    }

    fetchMetrics();
  }, []);

  return { metrics, loading, error };
}

