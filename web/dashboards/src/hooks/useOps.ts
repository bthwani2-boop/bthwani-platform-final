/**
 * Operations Dashboard Hooks
 * Hooks for DASH-OPS: live orders, dispatch, fleet, SLA, webhooks, audit
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPatch } from '@/lib/api-client';

// ========================================
// Types & Interfaces
// ========================================

export interface OpsStats {
  activeOrders: number;
  onlineCaptains: number;
  inTransit: number;
  completedToday: number;
  slaBreaches: number;
  pendingAssignments: number;
}

export interface DSHOrder {
  id: string;
  customer_name?: string;
  captain_name?: string;
  status: 'pending' | 'assigned' | 'picking_up' | 'in_transit' | 'delivered' | 'cancelled';
  eta?: string;
  created_at: string;
  updated_at: string;
  partner_name?: string;
  total_amount?: {
    amount: string;
    currency: string;
  };
}

export interface DSHOrderList {
  orders: DSHOrder[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface AMNRide {
  id: string;
  passenger_name?: string;
  captain_name?: string;
  status: 'waiting' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  fare?: {
    amount: string;
    currency: string;
  };
  created_at: string;
  updated_at: string;
}

export interface AMNRideList {
  rides: AMNRide[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface SLABreach {
  id: string;
  order_id: string;
  service: 'DSH' | 'AMN' | 'SND';
  breach_type: 'pickup_time' | 'delivery_time' | 'response_time';
  expected_time: string;
  actual_time?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
}

export interface SLABreachList {
  breaches: SLABreach[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Dispute {
  id: string;
  order_id: string;
  service: 'DSH' | 'AMN' | 'SND';
  type: 'delivery_issue' | 'payment_issue' | 'quality_issue' | 'other';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  created_at: string;
  updated_at: string;
  customer_name?: string;
  partner_name?: string;
}

export interface DisputeList {
  disputes: Dispute[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface WebhookMessage {
  id: string;
  partner_id?: string;
  order_id?: string;
  message_type: string;
  status: 'pending' | 'processed' | 'failed';
  hmac_valid: boolean;
  replay_window_ok: boolean;
  created_at: string;
  processed_at?: string;
}

export interface WebhookMessageList {
  messages: WebhookMessage[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface PartnerOnboarding {
  id: string;
  partner_name: string;
  status: 'pending' | 'reviewing' | 'approved' | 'rejected';
  submitted_at: string;
  reviewed_at?: string;
}

export interface PartnerOnboardingList {
  partners: PartnerOnboarding[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface AuditLog {
  id: string;
  action: string;
  actor: string;
  resource_type: string;
  resource_id: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

export interface AuditLogList {
  logs: AuditLog[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

// ========================================
// Hooks
// ========================================

/**
 * Hook to get operations statistics
 */
export function useOpsStats() {
  const [stats, setStats] = useState<OpsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        // const response = await apiGet<OpsStats>('/api/ops/stats');
        // setStats(response);
        
        // Fallback data for now
        setStats({
          activeOrders: 156,
          onlineCaptains: 89,
          inTransit: 67,
          completedToday: 423,
          slaBreaches: 3,
          pendingAssignments: 12,
        });
      } catch (err) {
        console.error('Failed to fetch ops stats:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setStats({
          activeOrders: 0,
          onlineCaptains: 0,
          inTransit: 0,
          completedToday: 0,
          slaBreaches: 0,
          pendingAssignments: 0,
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
 * Hook to manage DSH orders
 */
export function useDSHOrders() {
  const [orders, setOrders] = useState<DSHOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchOrders = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    partner_id?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.partner_id) params.append('partner_id', filters.partner_id);
      
      const url = `/api/ops/dls/orders${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<DSHOrderList>(url);
      setOrders(response.orders);
      return response;
    } catch (err) {
      console.error('Failed to fetch DSH orders:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setOrders([]);
      return { orders: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const getOrder = useCallback(async (orderId: string) => {
    try {
      setError(null);
      const response = await apiGet<DSHOrder>(`/api/ops/dls/orders/${orderId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const assignOrder = useCallback(async (orderId: string, data: { captain_id: string }) => {
    try {
      setError(null);
      const response = await apiPost<DSHOrder>(`/api/ops/dls/orders/${orderId}/dispatch/assign`, data);
      // Update local state
      setOrders((prev) => prev.map((o) => (o.id === orderId ? response : o)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    orders,
    loading,
    error,
    fetchOrders,
    getOrder,
    assignOrder,
  };
}

/**
 * Hook to manage AMN rides
 */
export function useAMNRides() {
  const [rides, setRides] = useState<AMNRide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRides = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      
      const url = `/api/amn/rides${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<AMNRideList>(url);
      setRides(response.rides);
      return response;
    } catch (err) {
      console.error('Failed to fetch AMN rides:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setRides([]);
      return { rides: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRides();
  }, [fetchRides]);

  return {
    rides,
    loading,
    error,
    fetchRides,
  };
}

/**
 * Hook to manage SLA breaches
 */
export function useSLABreaches() {
  const [breaches, setBreaches] = useState<SLABreach[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchBreaches = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    severity?: string;
    service?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.severity) params.append('severity', filters.severity);
      if (filters?.service) params.append('service', filters.service);
      
      const url = `/api/ops/dls/sla/breaches${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<SLABreachList>(url);
      setBreaches(response.breaches);
      return response;
    } catch (err) {
      console.error('Failed to fetch SLA breaches:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setBreaches([]);
      return { breaches: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBreaches();
  }, [fetchBreaches]);

  return {
    breaches,
    loading,
    error,
    fetchBreaches,
  };
}

/**
 * Hook to manage disputes
 */
export function useDisputes() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDisputes = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    service?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.service) params.append('service', filters.service);
      
      const url = `/api/ops/dls/disputes${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<DisputeList>(url);
      setDisputes(response.disputes);
      return response;
    } catch (err) {
      console.error('Failed to fetch disputes:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setDisputes([]);
      return { disputes: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDisputes();
  }, [fetchDisputes]);

  return {
    disputes,
    loading,
    error,
    fetchDisputes,
  };
}

/**
 * Hook to manage webhook messages
 */
export function useWebhookMessages() {
  const [messages, setMessages] = useState<WebhookMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchMessages = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    partner_id?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.partner_id) params.append('partner_id', filters.partner_id);
      
      const url = `/api/ops/dls/inbound/messages${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<WebhookMessageList>(url);
      setMessages(response.messages);
      return response;
    } catch (err) {
      console.error('Failed to fetch webhook messages:', err);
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

/**
 * Hook to manage partner onboarding
 */
export function usePartnerOnboarding() {
  const [partners, setPartners] = useState<PartnerOnboarding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchOnboarding = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      
      const url = `/api/ops/dls/partners/onboarding${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<PartnerOnboardingList>(url);
      setPartners(response.partners);
      return response;
    } catch (err) {
      console.error('Failed to fetch partner onboarding:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setPartners([]);
      return { partners: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOnboarding();
  }, [fetchOnboarding]);

  const sendNotification = useCallback(async (partnerId: string, data: unknown) => {
    try {
      setError(null);
      const response = await apiPost(`/api/ops/dls/partners/${partnerId}/notifications`, data);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    partners,
    loading,
    error,
    fetchOnboarding,
    sendNotification,
  };
}

/**
 * Hook to manage slot overrides
 */
export function useSlotOverrides() {
  const [error, setError] = useState<Error | null>(null);

  const overrideSlot = useCallback(async (slotId: string, data: unknown) => {
    try {
      setError(null);
      const response = await apiPatch(`/api/ops/dls/slots/${slotId}`, data);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    error,
    overrideSlot,
  };
}

/**
 * Hook to manage audit logs
 */
export function useAuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchLogs = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    action?: string;
    actor?: string;
    resource_type?: string;
    resource_id?: string;
    date_from?: string;
    date_to?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.action) params.append('action', filters.action);
      if (filters?.actor) params.append('actor', filters.actor);
      if (filters?.resource_type) params.append('resource_type', filters.resource_type);
      if (filters?.resource_id) params.append('resource_id', filters.resource_id);
      if (filters?.date_from) params.append('date_from', filters.date_from);
      if (filters?.date_to) params.append('date_to', filters.date_to);
      
      const url = `/api/ops/dls/audit/logs${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<AuditLogList>(url);
      setLogs(response.logs);
      return response;
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setLogs([]);
      return { logs: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return {
    logs,
    loading,
    error,
    fetchLogs,
  };
}

