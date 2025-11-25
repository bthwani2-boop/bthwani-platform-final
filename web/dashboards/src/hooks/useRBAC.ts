/**
 * RBAC Hooks
 * Hooks for checking user permissions and access
 */

import { useState, useCallback } from 'react';
import { apiPost } from '@/lib/api-client';

export interface RbacCheckRequest {
  resource: string;
  action: string;
  roles?: string[];
  userId?: string;
}

export interface RbacCheckResponse {
  hasAccess: boolean;
  reason?: string;
}

export interface RbacBarCheckRequest {
  role: string;
  surface: string;
  userId?: string;
}

export interface RbacBarCheckResponse {
  allowed: boolean;
}

export interface RbacBarActionCheckRequest {
  role: string;
  screenId: string;
  service: string;
  userId?: string;
}

export interface RbacBarActionCheckResponse {
  allowed: boolean;
  stepUpRequired?: boolean;
  stepUpReason?: string;
}

/**
 * Hook to check RBAC permissions
 */
export function useRbacCheck() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const checkAccess = useCallback(async (request: RbacCheckRequest): Promise<RbacCheckResponse> => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiPost<RbacCheckResponse>('/api/rbac/check', request);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      // Default to no access on error
      return { hasAccess: false, reason: error.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { checkAccess, loading, error };
}

/**
 * Hook to check Bar component access
 */
export function useBarAccess() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const checkBarAccess = useCallback(
    async (barId: string, request: RbacBarCheckRequest): Promise<RbacBarCheckResponse> => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiPost<RbacBarCheckResponse>(`/api/rbac/bar/${barId}`, request);
        return response;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        // Default to no access on error
        return { allowed: false };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return { checkBarAccess, loading, error };
}

/**
 * Hook to check Bar action access
 */
export function useBarActionAccess() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const checkBarActionAccess = useCallback(
    async (
      barId: string,
      actionId: string,
      request: RbacBarActionCheckRequest,
    ): Promise<RbacBarActionCheckResponse> => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiPost<RbacBarActionCheckResponse>(
          `/api/rbac/bar/${barId}/action/${actionId}`,
          request,
        );
        return response;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        // Default to no access on error
        return { allowed: false };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return { checkBarActionAccess, loading, error };
}

