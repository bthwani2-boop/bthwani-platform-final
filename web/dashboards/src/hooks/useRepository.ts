/**
 * Repository Dashboard Hooks
 * Hooks for Dashboards Repository: available, pending, archived dashboards
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '@/lib/api-client';

export interface DashboardTemplate {
  id: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  status: 'ready' | 'pending' | 'archived';
  progress?: number;
  archivedDate?: string;
  icon: string;
}

export interface DashboardTemplateList {
  dashboards: DashboardTemplate[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export function useRepositoryDashboards(status?: 'ready' | 'pending' | 'archived') {
  const [dashboards, setDashboards] = useState<DashboardTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDashboards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Replace with actual endpoint when available
      setDashboards([]);
      return { dashboards: [] };
    } catch (err) {
      console.error('Failed to fetch repository dashboards:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setDashboards([]);
      return { dashboards: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboards();
  }, [fetchDashboards]);

  const addDashboard = useCallback(async (dashboardId: string) => {
    try {
      setError(null);
      // TODO: Replace with actual endpoint
      throw new Error('Not implemented');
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
    addDashboard,
  };
}

