/**
 * Fleet Dashboard Hooks
 * Hooks for DASH-FLEET: captains, dispatch, shifts, incidents, live locations
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPatch } from '@/lib/api-client';

// ========================================
// Types & Interfaces
// ========================================

export interface Captain {
  id: string;
  captain_id: string;
  name: string;
  phone: string;
  email?: string;
  status: 'online' | 'offline' | 'on_task' | 'unavailable';
  rating?: number;
  total_trips?: number;
  vehicle_type?: string;
  vehicle_plate?: string;
  current_location?: {
    lat: number;
    lng: number;
  };
  last_seen?: string;
  created_at: string;
  updated_at: string;
}

export interface CaptainList {
  captains: Captain[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface UnassignedOrder {
  id: string;
  order_id: string;
  service: 'DSH' | 'AMN' | 'SND';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  pickup_location: {
    lat: number;
    lng: number;
    address?: string;
  };
  delivery_location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  created_at: string;
  estimated_pickup_time?: string;
}

export interface UnassignedOrderList {
  orders: UnassignedOrder[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Shift {
  id: string;
  captain_id: string;
  captain_name?: string;
  start_time: string;
  end_time?: string;
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  total_hours?: number;
  created_at: string;
  updated_at: string;
}

export interface ShiftList {
  shifts: Shift[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Incident {
  id: string;
  captain_id?: string;
  captain_name?: string;
  order_id?: string;
  type: 'accident' | 'breakdown' | 'theft' | 'violation' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'reported' | 'investigating' | 'resolved' | 'closed';
  description?: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  reported_at: string;
  resolved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface IncidentList {
  incidents: Incident[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface LiveLocation {
  captain_id: string;
  captain_name?: string;
  location: {
    lat: number;
    lng: number;
  };
  heading?: number;
  speed?: number;
  timestamp: string;
  status: 'online' | 'on_task' | 'offline';
}

export interface LiveLocationList {
  locations: LiveLocation[];
  updated_at: string;
}

// ========================================
// Hooks
// ========================================

/**
 * Hook to manage captains
 */
export function useCaptains() {
  const [captains, setCaptains] = useState<Captain[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchCaptains = useCallback(async (filters?: {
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
      setCaptains([]);
      return { captains: [] };
    } catch (err) {
      console.error('Failed to fetch captains:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setCaptains([]);
      return { captains: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCaptains();
  }, [fetchCaptains]);

  const getCaptain = useCallback(async (captainId: string) => {
    try {
      setError(null);
      const response = await apiGet<Captain>(`/api/fleet/captains/${captainId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const approveCaptain = useCallback(async (captainId: string) => {
    try {
      setError(null);
      const response = await apiPost<Captain>(`/api/fleet/captains/${captainId}/approve`, {});
      setCaptains((prev) => prev.map((c) => (c.id === captainId ? response : c)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const rejectCaptain = useCallback(async (captainId: string) => {
    try {
      setError(null);
      const response = await apiPost<Captain>(`/api/fleet/captains/${captainId}/reject`, {});
      setCaptains((prev) => prev.map((c) => (c.id === captainId ? response : c)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const forceOffline = useCallback(async (captainId: string) => {
    try {
      setError(null);
      const response = await apiPost<Captain>(`/api/fleet/captains/${captainId}/force-offline`, {});
      setCaptains((prev) => prev.map((c) => (c.id === captainId ? response : c)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    captains,
    loading,
    error,
    fetchCaptains,
    getCaptain,
    approveCaptain,
    rejectCaptain,
    forceOffline,
  };
}

/**
 * Hook to manage unassigned orders
 */
export function useUnassignedOrders() {
  const [orders, setOrders] = useState<UnassignedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchUnassignedOrders = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    service?: string;
    priority?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.service) params.append('service', filters.service);
      if (filters?.priority) params.append('priority', filters.priority);
      
      const url = `/api/fleet/dispatch/unassigned${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<UnassignedOrderList>(url);
      setOrders(response.orders);
      return response;
    } catch (err) {
      console.error('Failed to fetch unassigned orders:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setOrders([]);
      return { orders: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUnassignedOrders();
  }, [fetchUnassignedOrders]);

  const assignOrder = useCallback(async (orderId: string, data: { captain_id: string }) => {
    try {
      setError(null);
      const response = await apiPost(`/api/fleet/dispatch/orders/${orderId}/assign`, data);
      setOrders((prev) => prev.filter((o) => o.order_id !== orderId));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const reassignOrder = useCallback(async (orderId: string, data: { captain_id: string }) => {
    try {
      setError(null);
      const response = await apiPost(`/api/fleet/dispatch/orders/${orderId}/reassign`, data);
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
    fetchUnassignedOrders,
    assignOrder,
    reassignOrder,
  };
}

/**
 * Hook to manage shifts
 */
export function useShifts() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchShifts = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    captain_id?: string;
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
      if (filters?.captain_id) params.append('captain_id', filters.captain_id);
      if (filters?.date_from) params.append('date_from', filters.date_from);
      if (filters?.date_to) params.append('date_to', filters.date_to);
      
      const url = `/api/fleet/shifts${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<ShiftList>(url);
      setShifts(response.shifts);
      return response;
    } catch (err) {
      console.error('Failed to fetch shifts:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setShifts([]);
      return { shifts: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShifts();
  }, [fetchShifts]);

  const assignShift = useCallback(async (shiftId: string, data: { captain_id: string }) => {
    try {
      setError(null);
      const response = await apiPost<Shift>(`/api/fleet/shifts/${shiftId}/assign`, data);
      setShifts((prev) => prev.map((s) => (s.id === shiftId ? response : s)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    shifts,
    loading,
    error,
    fetchShifts,
    assignShift,
  };
}

/**
 * Hook to manage incidents
 */
export function useIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchIncidents = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    severity?: string;
    type?: string;
    captain_id?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.severity) params.append('severity', filters.severity);
      if (filters?.type) params.append('type', filters.type);
      if (filters?.captain_id) params.append('captain_id', filters.captain_id);
      
      const url = `/api/fleet/incidents${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<IncidentList>(url);
      setIncidents(response.incidents);
      return response;
    } catch (err) {
      console.error('Failed to fetch incidents:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setIncidents([]);
      return { incidents: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const createIncident = useCallback(async (data: {
    captain_id?: string;
    order_id?: string;
    type: string;
    severity: string;
    description?: string;
    location?: {
      lat: number;
      lng: number;
      address?: string;
    };
  }) => {
    try {
      setError(null);
      const response = await apiPost<Incident>('/api/fleet/incidents', data);
      setIncidents((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    incidents,
    loading,
    error,
    fetchIncidents,
    createIncident,
  };
}

/**
 * Hook to get live locations
 */
export function useLiveLocations() {
  const [locations, setLocations] = useState<LiveLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchLiveLocations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiGet<LiveLocationList>('/api/fleet/live/locations');
      setLocations(response.locations);
      return response;
    } catch (err) {
      console.error('Failed to fetch live locations:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setLocations([]);
      return { locations: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveLocations();
    // Refresh every 30 seconds
    const interval = setInterval(fetchLiveLocations, 30000);
    return () => clearInterval(interval);
  }, [fetchLiveLocations]);

  return {
    locations,
    loading,
    error,
    fetchLiveLocations,
  };
}

