/**
 * User Preferences Hooks
 * Hooks for managing user preferences and pinned dashboards
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '@/lib/api-client';

export interface UserPreferences {
  locale?: 'ar' | 'en';
  theme?: 'light' | 'dark' | 'auto';
  timezone?: string;
  dateFormat?: string;
  timeFormat?: '12h' | '24h';
  notifications?: Record<string, unknown>;
  dashboardSettings?: Record<string, unknown>;
}

export interface PinnedDashboardsResponse {
  dashboards: string[];
  source: 'backend' | 'local' | 'fallback' | 'error';
}

export interface PinDashboardRequest {
  dashboardId: string;
  action: 'pin' | 'unpin';
}

/**
 * Hook to get and update user preferences
 */
export function useUserPreferences() {
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function fetchPreferences() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<UserPreferences>('/api/user/preferences');
        setPreferences(response);
      } catch (err) {
        console.error('Failed to fetch preferences:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        // Set default preferences
        setPreferences({
          locale: 'ar',
          theme: 'light',
          timezone: 'Asia/Aden',
          timeFormat: '24h',
        });
      } finally {
        setLoading(false);
      }
    }

    fetchPreferences();
  }, []);

  const updatePreferences = useCallback(async (newPreferences: UserPreferences) => {
    try {
      setUpdating(true);
      setError(null);
      const response = await apiPost<UserPreferences>('/api/user/preferences', newPreferences);
      setPreferences(response);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setUpdating(false);
    }
  }, []);

  return { preferences, loading, error, updating, updatePreferences };
}

/**
 * Hook to get and manage pinned dashboards
 */
export function usePinnedDashboards() {
  const [pinnedDashboards, setPinnedDashboards] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [updating, setUpdating] = useState(false);
  const [source, setSource] = useState<'backend' | 'local' | 'fallback' | 'error'>('local');

  useEffect(() => {
    async function fetchPinnedDashboards() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<PinnedDashboardsResponse>('/api/user/pinned-dashboards');
        setPinnedDashboards(response.dashboards);
        setSource(response.source);
      } catch (err) {
        console.error('Failed to fetch pinned dashboards:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        // Fallback to localStorage
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem('dashboard_pinned');
          if (stored) {
            try {
              const parsed = JSON.parse(stored);
              setPinnedDashboards(parsed);
              setSource('local');
            } catch {
              setPinnedDashboards([]);
              setSource('error');
            }
          } else {
            setPinnedDashboards([]);
            setSource('fallback');
          }
        }
      } finally {
        setLoading(false);
      }
    }

    fetchPinnedDashboards();
  }, []);

  const pinDashboard = useCallback(async (dashboardId: string) => {
    try {
      setUpdating(true);
      setError(null);
      await apiPost('/api/user/pinned-dashboards', {
        dashboardId,
        action: 'pin',
      } as PinDashboardRequest);
      setPinnedDashboards((prev) => {
        const updated = prev.includes(dashboardId) ? prev : [...prev, dashboardId];
        // Update localStorage as fallback
        if (typeof window !== 'undefined') {
          localStorage.setItem('dashboard_pinned', JSON.stringify(updated));
        }
        return updated;
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      // Still update local state
      setPinnedDashboards((prev) => {
        const updated = prev.includes(dashboardId) ? prev : [...prev, dashboardId];
        if (typeof window !== 'undefined') {
          localStorage.setItem('dashboard_pinned', JSON.stringify(updated));
        }
        return updated;
      });
    } finally {
      setUpdating(false);
    }
  }, []);

  const unpinDashboard = useCallback(async (dashboardId: string) => {
    try {
      setUpdating(true);
      setError(null);
      await apiPost('/api/user/pinned-dashboards', {
        dashboardId,
        action: 'unpin',
      } as PinDashboardRequest);
      setPinnedDashboards((prev) => {
        const updated = prev.filter((id) => id !== dashboardId);
        // Update localStorage as fallback
        if (typeof window !== 'undefined') {
          localStorage.setItem('dashboard_pinned', JSON.stringify(updated));
        }
        return updated;
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      // Still update local state
      setPinnedDashboards((prev) => {
        const updated = prev.filter((id) => id !== dashboardId);
        if (typeof window !== 'undefined') {
          localStorage.setItem('dashboard_pinned', JSON.stringify(updated));
        }
        return updated;
      });
    } finally {
      setUpdating(false);
    }
  }, []);

  const togglePin = useCallback(
    async (dashboardId: string) => {
      if (pinnedDashboards.includes(dashboardId)) {
        await unpinDashboard(dashboardId);
      } else {
        await pinDashboard(dashboardId);
      }
    },
    [pinnedDashboards, pinDashboard, unpinDashboard],
  );

  return {
    pinnedDashboards,
    loading,
    error,
    updating,
    source,
    pinDashboard,
    unpinDashboard,
    togglePin,
  };
}

