/**
 * Partner Dashboard Hooks
 * Hooks for DASH-PARTNER: partner management, inbound messages
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPatch } from '@/lib/api-client';

// ========================================
// Types & Interfaces
// ========================================

export interface Partner {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: 'active' | 'inactive' | 'suspended';
  store_count?: number;
  total_orders?: number;
  created_at: string;
  updated_at: string;
}

export interface PartnerList {
  partners: Partner[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface InboundMessage {
  id: string;
  partner_id: string;
  message_type: string;
  payload: unknown;
  status: 'pending' | 'processed' | 'failed';
  created_at: string;
  processed_at?: string;
}

export interface InboundMessageList {
  messages: InboundMessage[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

// ========================================
// Hooks
// ========================================

/**
 * Hook to manage partners
 */
export function usePartners() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchPartners = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    search?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.search) params.append('search', filters.search);
      
      // TODO: Replace with actual endpoint when available
      setPartners([]);
      return { partners: [] };
    } catch (err) {
      console.error('Failed to fetch partners:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setPartners([]);
      return { partners: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  return {
    partners,
    loading,
    error,
    fetchPartners,
  };
}

/**
 * Hook to manage inbound messages
 */
export function useInboundMessages() {
  const [messages, setMessages] = useState<InboundMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchMessages = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    partner_id?: string;
    status?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.partner_id) params.append('partner_id', filters.partner_id);
      if (filters?.status) params.append('status', filters.status);
      
      // TODO: Replace with actual endpoint when available
      setMessages([]);
      return { messages: [] };
    } catch (err) {
      console.error('Failed to fetch inbound messages:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setMessages([]);
      return { messages: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  return {
    messages,
    loading,
    error,
    fetchMessages,
  };
}

