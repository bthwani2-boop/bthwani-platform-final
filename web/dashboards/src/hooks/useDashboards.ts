/**
 * Dashboard Data Hooks
 * Hooks for fetching dashboard data from API
 */

import { useState, useEffect } from 'react';
import { apiGet } from '@/lib/api-client';

export interface DashboardHub {
  hub_id: string;
  name_ar: string;
  name_en: string;
  icon: string;
  description_ar?: string;
  description_en?: string;
  rbac_required?: string[];
  services?: string[];
  tabs?: DashboardTab[];
}

export interface DashboardTab {
  tab_id: string;
  name_ar: string;
  name_en: string;
  service?: string;
  screens?: string[];
  sub_tabs?: DashboardSubTab[];
}

export interface DashboardSubTab {
  sub_tab_id: string;
  name_ar: string;
  name_en: string;
  screens?: string[];
}

export interface DashboardListResponse {
  dashboards: DashboardHub[];
  source: 'backend' | 'local' | 'fallback';
}

export interface DashboardResponse extends DashboardHub {
  source: 'backend' | 'local';
}

/**
 * Hook to fetch all dashboards
 */
export function useDashboards() {
  const [dashboards, setDashboards] = useState<DashboardHub[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [source, setSource] = useState<'backend' | 'local' | 'fallback'>('local');

  useEffect(() => {
    async function fetchDashboards() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<DashboardListResponse>('/api/dashboards');
        setDashboards(response.dashboards);
        setSource(response.source);
      } catch (err) {
        console.error('Failed to fetch dashboards:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        // Fallback to empty array
        setDashboards([]);
        setSource('fallback');
      } finally {
        setLoading(false);
      }
    }

    fetchDashboards();
  }, []);

  return { dashboards, loading, error, source };
}

/**
 * Hook to fetch a single dashboard by ID
 */
export function useDashboard(hubId: string | null) {
  const [dashboard, setDashboard] = useState<DashboardHub | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [source, setSource] = useState<'backend' | 'local'>('local');

  useEffect(() => {
    if (!hubId) {
      setDashboard(null);
      setLoading(false);
      return;
    }

    async function fetchDashboard() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<DashboardResponse>(`/api/dashboards/${hubId}`);
        setDashboard(response);
        setSource(response.source);
      } catch (err) {
        console.error(`Failed to fetch dashboard ${hubId}:`, err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setDashboard(null);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [hubId]);

  return { dashboard, loading, error, source };
}

