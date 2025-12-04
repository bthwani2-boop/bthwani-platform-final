/**
 * Tech/Developer Experience Dashboard Hooks
 * Hooks for DASH-TECH-XP: API specs, keys, environments
 * Renamed from useDeveloper.ts on 2025-12-04 for SSOT standardization
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiDelete } from '@/lib/api-client';

export interface DeveloperStats {
  api_requests_today: number;
  active_keys: number;
  endpoints: number;
  success_rate: number;
}

export interface APIKey {
  id: string;
  name: string;
  key: string;
  status: 'active' | 'revoked' | 'expired';
  calls: number;
  created_at: string;
  expires_at?: string;
}

export interface APIKeyList {
  keys: APIKey[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface APISpec {
  id: string;
  name: string;
  version: string;
  format: 'openapi' | 'swagger' | 'graphql';
  status: 'published' | 'draft' | 'deprecated';
  endpoints_count: number;
  created_at: string;
  updated_at: string;
}

export interface APISpecList {
  specs: APISpec[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface APIEndpoint {
  id: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  calls: number;
  avg_latency: number;
  success_rate: number;
  last_called?: string;
}

export interface APIEndpointList {
  endpoints: APIEndpoint[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface TestEnvironment {
  id: string;
  name: string;
  url: string;
  status: 'active' | 'inactive' | 'maintenance';
  api_version: string;
  created_at: string;
}

export interface TestEnvironmentList {
  environments: TestEnvironment[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface APIConsumption {
  period: string;
  requests: number;
  errors: number;
  avg_latency: number;
  unique_users: number;
}

export function useDeveloperStats() {
  const [stats, setStats] = useState<DeveloperStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        setStats({
          api_requests_today: 1200000,
          active_keys: 45,
          endpoints: 156,
          success_rate: 99.8,
        });
      } catch (err) {
        console.error('Failed to fetch developer stats:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return { stats, loading, error };
}

export function useAPIKeys() {
  const [keys, setKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchKeys = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Replace with actual endpoint when available
      setKeys([]);
      return { keys: [] };
    } catch (err) {
      console.error('Failed to fetch API keys:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setKeys([]);
      return { keys: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  return {
    keys,
    loading,
    error,
    fetchKeys,
  };
}

/**
 * Hook to get API specifications
 */
export function useAPISpecs() {
  const [specs, setSpecs] = useState<APISpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSpecs = useCallback(async (filters?: {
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
      
      const url = `/api/dev/specs${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<APISpecList>(url);
      setSpecs(response.specs);
      return response;
    } catch (err) {
      console.error('Failed to fetch API specs:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Fallback data
      const fallbackSpecs: APISpec[] = [
        {
          id: '1',
          name: 'Master OpenAPI',
          version: '2.0.0',
          format: 'openapi',
          status: 'published',
          endpoints_count: 156,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'DSH Service API',
          version: '2.2.1',
          format: 'openapi',
          status: 'published',
          endpoints_count: 45,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];
      setSpecs(fallbackSpecs);
      return { specs: fallbackSpecs };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSpecs();
  }, [fetchSpecs]);

  return {
    specs,
    loading,
    error,
    fetchSpecs,
  };
}

/**
 * Hook to get API endpoints
 */
export function useEndpoints() {
  const [endpoints, setEndpoints] = useState<APIEndpoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEndpoints = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    method?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.method) params.append('method', filters.method);
      
      const url = `/api/dev/endpoints${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<APIEndpointList>(url);
      setEndpoints(response.endpoints);
      return response;
    } catch (err) {
      console.error('Failed to fetch API endpoints:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Fallback data
      const fallbackEndpoints: APIEndpoint[] = [
        {
          id: '1',
          path: '/api/v1/orders',
          method: 'GET',
          calls: 234000,
          avg_latency: 45,
          success_rate: 99.8,
          last_called: new Date().toISOString(),
        },
        {
          id: '2',
          path: '/api/v1/orders',
          method: 'POST',
          calls: 89000,
          avg_latency: 120,
          success_rate: 99.5,
          last_called: new Date().toISOString(),
        },
      ];
      setEndpoints(fallbackEndpoints);
      return { endpoints: fallbackEndpoints };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEndpoints();
  }, [fetchEndpoints]);

  return {
    endpoints,
    loading,
    error,
    fetchEndpoints,
  };
}

/**
 * Hook to get test environments
 */
export function useTestEnvironments() {
  const [environments, setEnvironments] = useState<TestEnvironment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEnvironments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Replace with actual endpoint when available
      // const response = await apiGet<TestEnvironmentList>('/api/dev/environments');
      // setEnvironments(response.environments);
      
      // Fallback data
      const fallbackEnvs: TestEnvironment[] = [
        {
          id: '1',
          name: 'Development',
          url: 'https://api-dev.bthwani.com',
          status: 'active',
          api_version: '2.0.0',
          created_at: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Staging',
          url: 'https://api-stage.bthwani.com',
          status: 'active',
          api_version: '2.0.0',
          created_at: new Date().toISOString(),
        },
        {
          id: '3',
          name: 'Production',
          url: 'https://api.bthwani.com',
          status: 'active',
          api_version: '2.0.0',
          created_at: new Date().toISOString(),
        },
      ];
      setEnvironments(fallbackEnvs);
      return { environments: fallbackEnvs };
    } catch (err) {
      console.error('Failed to fetch test environments:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setEnvironments([]);
      return { environments: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnvironments();
  }, [fetchEnvironments]);

  return {
    environments,
    loading,
    error,
    fetchEnvironments,
  };
}

/**
 * Hook to get API consumption metrics
 */
export function useAPIConsumption(filters?: {
  dateFrom?: string;
  dateTo?: string;
  groupBy?: 'day' | 'week' | 'month';
}) {
  const [consumption, setConsumption] = useState<APIConsumption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchConsumption() {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
        if (filters?.dateTo) params.append('dateTo', filters.dateTo);
        if (filters?.groupBy) params.append('groupBy', filters.groupBy);
        
        const url = `/api/dev/consumption${params.toString() ? `?${params.toString()}` : ''}`;
        const response = await apiGet<{ consumption: APIConsumption[] }>(url);
        setConsumption(response.consumption);
      } catch (err) {
        console.error('Failed to fetch API consumption:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        // Fallback data
        const fallbackConsumption: APIConsumption[] = [
          {
            period: '2025-01-26',
            requests: 1200000,
            errors: 2400,
            avg_latency: 45,
            unique_users: 1250,
          },
        ];
        setConsumption(fallbackConsumption);
      } finally {
        setLoading(false);
      }
    }

    fetchConsumption();
  }, [filters?.dateFrom, filters?.dateTo, filters?.groupBy]);

  return { consumption, loading, error };
}

