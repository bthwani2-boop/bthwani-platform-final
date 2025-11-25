/**
 * Observability Dashboard Hooks
 * Hooks for Observability Dashboard: health, alerts, tracing, logs
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '@/lib/api-client';

export interface ServiceHealth {
  service: string;
  status: 'healthy' | 'degraded' | 'down';
  uptime: number;
  latency: number;
  last_check: string;
}

export interface ServiceHealthList {
  services: ServiceHealth[];
  updated_at: string;
}

export interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info' | 'resolved';
  message: string;
  timestamp: string;
  service?: string;
}

export interface AlertList {
  alerts: Alert[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export function useServiceHealth() {
  const [health, setHealth] = useState<ServiceHealthList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchHealth() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        setHealth({
          services: [],
          updated_at: new Date().toISOString(),
        });
      } catch (err) {
        console.error('Failed to fetch service health:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setHealth(null);
      } finally {
        setLoading(false);
      }
    }

    fetchHealth();
    // Refresh every 30 seconds
    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return { health, loading, error };
}

export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAlerts = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    severity?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Replace with actual endpoint when available
      setAlerts([]);
      return { alerts: [] };
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setAlerts([]);
      return { alerts: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  return {
    alerts,
    loading,
    error,
    fetchAlerts,
  };
}

