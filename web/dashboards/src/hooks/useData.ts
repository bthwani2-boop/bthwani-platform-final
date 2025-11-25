/**
 * Data Dashboard Hooks
 * Hooks for Data Dashboard: entities, repositories, queries, reports
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '@/lib/api-client';

export interface DataStats {
  total_records: number;
  today_queries: number;
  scheduled_reports: number;
  bi_dashboards: number;
}

export interface Report {
  id: string;
  name: string;
  status: 'completed' | 'running' | 'scheduled' | 'failed';
  last_run?: string;
  created_at: string;
}

export interface ReportList {
  reports: Report[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface DataEntity {
  id: string;
  name: string;
  type: string;
  schema?: unknown;
  record_count: number;
  last_updated: string;
}

export interface DataEntityList {
  entities: DataEntity[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface DataWarehouse {
  id: string;
  name: string;
  type: 'postgresql' | 'redis' | 'elasticsearch' | 's3' | 'other';
  status: 'connected' | 'disconnected' | 'error';
  record_count?: number;
  size?: string;
  last_sync?: string;
}

export interface DataWarehouseList {
  warehouses: DataWarehouse[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface DataQuery {
  id: string;
  name: string;
  query: string;
  status: 'success' | 'failed' | 'running';
  execution_time?: number;
  rows_returned?: number;
  executed_at?: string;
}

export interface DataQueryList {
  queries: DataQuery[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface BIDashboard {
  id: string;
  name: string;
  description?: string;
  widgets: number;
  status: 'published' | 'draft' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface BIDashboardList {
  dashboards: BIDashboard[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface DataGovernancePolicy {
  id: string;
  name: string;
  type: 'retention' | 'access' | 'quality' | 'privacy';
  status: 'active' | 'inactive';
  description?: string;
  created_at: string;
}

export function useDataStats() {
  const [stats, setStats] = useState<DataStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        setStats({
          total_records: 12500000,
          today_queries: 45678,
          scheduled_reports: 23,
          bi_dashboards: 15,
        });
      } catch (err) {
        console.error('Failed to fetch data stats:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return { stats, loading, error };
}

export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Replace with actual endpoint when available
      setReports([]);
      return { reports: [] };
    } catch (err) {
      console.error('Failed to fetch reports:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setReports([]);
      return { reports: [] };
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
 * Hook to get data entities
 */
export function useDataEntities() {
  const [entities, setEntities] = useState<DataEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEntities = useCallback(async (filters?: {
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
      
      const url = `/api/data/entities${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<DataEntityList>(url);
      setEntities(response.entities);
      return response;
    } catch (err) {
      console.error('Failed to fetch data entities:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Fallback data
      const fallbackEntities: DataEntity[] = [
        {
          id: '1',
          name: 'orders',
          type: 'table',
          record_count: 1250000,
          last_updated: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'users',
          type: 'table',
          record_count: 450000,
          last_updated: new Date().toISOString(),
        },
      ];
      setEntities(fallbackEntities);
      return { entities: fallbackEntities };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntities();
  }, [fetchEntities]);

  return {
    entities,
    loading,
    error,
    fetchEntities,
  };
}

/**
 * Hook to get data warehouses
 */
export function useDataWarehouses() {
  const [warehouses, setWarehouses] = useState<DataWarehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchWarehouses() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        // const response = await apiGet<DataWarehouseList>('/api/data/warehouses');
        // setWarehouses(response.warehouses);
        
        // Fallback data
        const fallbackWarehouses: DataWarehouse[] = [
          {
            id: '1',
            name: 'PostgreSQL',
            type: 'postgresql',
            status: 'connected',
            record_count: 8200000,
            size: '45GB',
            last_sync: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'Redis',
            type: 'redis',
            status: 'connected',
            record_count: 1500000,
            size: '2GB',
            last_sync: new Date().toISOString(),
          },
          {
            id: '3',
            name: 'Elasticsearch',
            type: 'elasticsearch',
            status: 'connected',
            record_count: 2800000,
            size: '12GB',
            last_sync: new Date().toISOString(),
          },
        ];
        setWarehouses(fallbackWarehouses);
      } catch (err) {
        console.error('Failed to fetch data warehouses:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setWarehouses([]);
      } finally {
        setLoading(false);
      }
    }

    fetchWarehouses();
  }, []);

  return { warehouses, loading, error };
}

/**
 * Hook to get data queries
 */
export function useDataQueries() {
  const [queries, setQueries] = useState<DataQuery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchQueries = useCallback(async (filters?: {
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
      
      const url = `/api/data/queries${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<DataQueryList>(url);
      setQueries(response.queries);
      return response;
    } catch (err) {
      console.error('Failed to fetch data queries:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setQueries([]);
      return { queries: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueries();
  }, [fetchQueries]);

  const executeQuery = useCallback(async (query: string) => {
    try {
      setError(null);
      const response = await apiPost<DataQuery>('/api/data/queries/execute', { query });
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
    executeQuery,
  };
}

/**
 * Hook to get BI dashboards
 */
export function useBIAnalytics() {
  const [dashboards, setDashboards] = useState<BIDashboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDashboards = useCallback(async (filters?: {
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
      
      const url = `/api/bi/dashboards${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<BIDashboardList>(url);
      setDashboards(response.dashboards);
      return response;
    } catch (err) {
      console.error('Failed to fetch BI dashboards:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Fallback data
      const fallbackDashboards: BIDashboard[] = [
        {
          id: '1',
          name: 'Sales Dashboard',
          description: 'Sales performance metrics',
          widgets: 8,
          status: 'published',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Operations Dashboard',
          description: 'Operations metrics',
          widgets: 12,
          status: 'published',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];
      setDashboards(fallbackDashboards);
      return { dashboards: fallbackDashboards };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboards();
  }, [fetchDashboards]);

  return {
    dashboards,
    loading,
    error,
    fetchDashboards,
  };
}

/**
 * Hook to get data governance policies
 */
export function useDataGovernance() {
  const [policies, setPolicies] = useState<DataGovernancePolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchPolicies() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        // const response = await apiGet<{ policies: DataGovernancePolicy[] }>('/api/data/governance/policies');
        // setPolicies(response.policies);
        
        // Fallback data
        const fallbackPolicies: DataGovernancePolicy[] = [
          {
            id: '1',
            name: 'Data Retention Policy',
            type: 'retention',
            status: 'active',
            description: 'Retain data for 7 years',
            created_at: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'PII Access Control',
            type: 'access',
            status: 'active',
            description: 'Restrict access to PII data',
            created_at: new Date().toISOString(),
          },
        ];
        setPolicies(fallbackPolicies);
      } catch (err) {
        console.error('Failed to fetch data governance policies:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setPolicies([]);
      } finally {
        setLoading(false);
      }
    }

    fetchPolicies();
  }, []);

  return { policies, loading, error };
}

