/**
 * SSOT Dashboard Hooks
 * Hooks for DASH-SSOT: decisions, guards, index, registry, snapshots
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPut } from '@/lib/api-client';

// ========================================
// Types & Interfaces
// ========================================

export interface SSOTDecision {
  id: string;
  title: string;
  status: 'proposed' | 'accepted' | 'rejected' | 'superseded';
  context?: string;
  decision?: string;
  consequences?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface SSOTDecisionList {
  decisions: SSOTDecision[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface GuardsReport {
  guard_id: string;
  name: string;
  status: 'pass' | 'fail' | 'warning';
  last_run: string;
  details?: unknown;
}

export interface GuardsReportList {
  guards: GuardsReport[];
  updated_at: string;
}

export interface SSOTIndex {
  version: string;
  artifacts: Array<{
    id: string;
    type: string;
    path: string;
    last_updated: string;
  }>;
  updated_at: string;
}

export interface RegistryChat {
  id: string;
  artifact_id: string;
  artifact_type: string;
  message: string;
  created_by: string;
  created_at: string;
}

export interface RegistryChatList {
  chats: RegistryChat[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Snapshot {
  id: string;
  name: string;
  description?: string;
  artifacts: string[];
  created_at: string;
  created_by?: string;
}

// ========================================
// Hooks
// ========================================

/**
 * Hook to manage SSOT decisions
 */
export function useSSOTDecisions() {
  const [decisions, setDecisions] = useState<SSOTDecision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDecisions = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    tags?: string[];
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.tags) filters.tags.forEach(tag => params.append('tags', tag));
      
      const url = `/api/ssot/decisions${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<SSOTDecisionList>(url);
      setDecisions(response.decisions);
      return response;
    } catch (err) {
      console.error('Failed to fetch SSOT decisions:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setDecisions([]);
      return { decisions: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDecisions();
  }, [fetchDecisions]);

  const createDecision = useCallback(async (data: {
    title: string;
    context?: string;
    decision?: string;
    consequences?: string;
    tags?: string[];
  }) => {
    try {
      setError(null);
      const response = await apiPost<SSOTDecision>('/api/ssot/decisions', data);
      setDecisions((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    decisions,
    loading,
    error,
    fetchDecisions,
    createDecision,
  };
}

/**
 * Hook to get guards report
 */
export function useGuardsReport() {
  const [report, setReport] = useState<GuardsReportList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchReport() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<GuardsReportList>('/api/ssot/guards/report');
        setReport(response);
      } catch (err) {
        console.error('Failed to fetch guards report:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setReport(null);
      } finally {
        setLoading(false);
      }
    }

    fetchReport();
  }, []);

  const runGuards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiPost<GuardsReportList>('/api/ssot/guards/run', {});
      setReport(response);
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
    report,
    loading,
    error,
    runGuards,
  };
}

/**
 * Hook to manage SSOT index
 */
export function useSSOTIndex() {
  const [index, setIndex] = useState<SSOTIndex | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchIndex() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<SSOTIndex>('/api/ssot/index');
        setIndex(response);
      } catch (err) {
        console.error('Failed to fetch SSOT index:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setIndex(null);
      } finally {
        setLoading(false);
      }
    }

    fetchIndex();
  }, []);

  const updateIndex = useCallback(async (data: SSOTIndex) => {
    try {
      setError(null);
      const response = await apiPut<SSOTIndex>('/api/ssot/index', data);
      setIndex(response);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    index,
    loading,
    error,
    updateIndex,
  };
}

/**
 * Hook to manage registry chats
 */
export function useRegistryChats() {
  const [chats, setChats] = useState<RegistryChat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchChats = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    artifact_id?: string;
    artifact_type?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.artifact_id) params.append('artifact_id', filters.artifact_id);
      if (filters?.artifact_type) params.append('artifact_type', filters.artifact_type);
      
      const url = `/api/ssot/registry/chats${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<RegistryChatList>(url);
      setChats(response.chats);
      return response;
    } catch (err) {
      console.error('Failed to fetch registry chats:', err);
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
 * Hook to manage snapshots
 */
export function useSnapshots() {
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(false);

  const createSnapshot = useCallback(async (data: {
    name: string;
    description?: string;
    artifacts?: string[];
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiPost<Snapshot>('/api/ssot/snapshots', data);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const patchRegistry = useCallback(async (data: {
    artifact_id: string;
    artifact_type: string;
    patch: unknown;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiPost('/api/ssot/registry/patch', data);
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
    createSnapshot,
    patchRegistry,
  };
}

