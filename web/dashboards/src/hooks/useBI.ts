/**
 * Business Intelligence Dashboard Hooks
 * Hooks for DASH-BI: widgets, dashboards, metrics, queries, reports, exports, alerts
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPatch, apiDelete } from '@/lib/api-client';

// ========================================
// Types & Interfaces
// ========================================

export interface BIWidget {
  id: string;
  widget_id: string;
  name: string;
  type: 'chart' | 'table' | 'metric' | 'map';
  config: unknown;
  created_at: string;
  updated_at: string;
}

export interface BIDashboard {
  id: string;
  name: string;
  description?: string;
  widgets: BIWidget[];
  created_at: string;
  updated_at: string;
}

export interface BIMetric {
  id: string;
  name: string;
  value: number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  change_percentage?: number;
  period: string;
}

export interface BIQuery {
  id: string;
  name: string;
  query: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: unknown;
  created_at: string;
  completed_at?: string;
}

export interface BIReport {
  id: string;
  name: string;
  type: string;
  status: 'generating' | 'completed' | 'failed';
  download_url?: string;
  created_at: string;
  completed_at?: string;
}

export interface BIAlert {
  id: string;
  name: string;
  condition: string;
  threshold: number;
  status: 'active' | 'triggered' | 'resolved' | 'disabled';
  triggered_at?: string;
  created_at: string;
}

// ========================================
// Hooks
// ========================================

/**
 * Hook to manage BI dashboards
 */
export function useBIDashboards() {
  const [dashboards, setDashboards] = useState<BIDashboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDashboards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiGet<BIDashboard[]>('/api/bi/dashboards');
      setDashboards(response);
      return response;
    } catch (err) {
      console.error('Failed to fetch BI dashboards:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setDashboards([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboards();
  }, [fetchDashboards]);

  const getDashboard = useCallback(async (dashboardId: string) => {
    try {
      setError(null);
      const response = await apiGet<BIDashboard>(`/api/bi/dashboards/${dashboardId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    dashboards,
    loading,
    error,
    fetchDashboards,
    getDashboard,
  };
}

/**
 * Hook to get BI metrics
 */
export function useBIMetrics() {
  const [metrics, setMetrics] = useState<BIMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<BIMetric[]>('/api/bi/metrics');
        setMetrics(response);
      } catch (err) {
        console.error('Failed to fetch BI metrics:', err);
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

/**
 * Hook to manage BI queries
 */
export function useBIQueries() {
  const [queries, setQueries] = useState<BIQuery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchQueries = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiGet<BIQuery[]>('/api/bi/queries');
      setQueries(response);
      return response;
    } catch (err) {
      console.error('Failed to fetch BI queries:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setQueries([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueries();
  }, [fetchQueries]);

  const runQuery = useCallback(async (query: string) => {
    try {
      setError(null);
      const response = await apiPost<BIQuery>('/api/bi/queries/run', { query });
      setQueries((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    queries,
    loading,
    error,
    fetchQueries,
    runQuery,
  };
}

/**
 * Hook to manage BI reports
 */
export function useBIReports() {
  const [reports, setReports] = useState<BIReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiGet<BIReport[]>('/api/bi/reports');
      setReports(response);
      return response;
    } catch (err) {
      console.error('Failed to fetch BI reports:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setReports([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return {
    reports,
    loading,
    error,
    fetchReports,
  };
}

/**
 * Hook to manage BI alerts
 */
export function useBIAlerts() {
  const [alerts, setAlerts] = useState<BIAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiGet<BIAlert[]>('/api/bi/alerts');
      setAlerts(response);
      return response;
    } catch (err) {
      console.error('Failed to fetch BI alerts:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setAlerts([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const getAlert = useCallback(async (alertId: string) => {
    try {
      setError(null);
      const response = await apiGet<BIAlert>(`/api/bi/alerts/${alertId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    alerts,
    loading,
    error,
    fetchAlerts,
    getAlert,
  };
}

/**
 * Hook to manage BI exports
 */
export function useBIExports() {
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(false);

  const createExport = useCallback(async (data: {
    type: string;
    format: 'csv' | 'xlsx' | 'pdf';
    filters?: unknown;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiPost<{ job_id: string; download_url?: string }>('/api/bi/exports', data);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const getExport = useCallback(async (jobId: string) => {
    try {
      setError(null);
      const response = await apiGet<BIReport>(`/api/bi/exports/${jobId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    loading,
    error,
    createExport,
    getExport,
  };
}

