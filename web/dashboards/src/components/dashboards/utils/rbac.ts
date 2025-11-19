/**
 * RBAC Helper - Production Ready
 *
 * Client-side RBAC helper for dashboard access control
 * Fully integrated with backend RBAC service
 */

import { apiPost, ApiClientError } from '@/lib/api-client';

export interface RbacCheckResult {
  hasAccess: boolean;
  warning?: string;
  stepUpRequired?: boolean;
  stepUpReason?: string;
}

/**
 * Check if user has access to a dashboard based on required roles (Sync version)
 * Fast client-side check for immediate UI feedback
 */
export function checkDashboardAccess(
  requiredRoles: string[] | undefined,
  userRoles: string[],
): RbacCheckResult {
  // If no roles required, allow access
  if (!requiredRoles || requiredRoles.length === 0) {
    return { hasAccess: true };
  }

  // Client-side check (fast)
  const hasRequiredRole = requiredRoles.some((role) => userRoles.includes(role));

  if (!hasRequiredRole) {
    return {
      hasAccess: false,
      warning: `يتطلب الأدوار: ${requiredRoles.join(', ')}`,
    };
  }

  return { hasAccess: true };
}

/**
 * Verify dashboard access with backend (Async version)
 * Optional backend verification for additional security
 */
export async function verifyDashboardAccess(
  requiredRoles: string[] | undefined,
  userRoles: string[],
  userId?: string,
): Promise<RbacCheckResult> {
  // First do client-side check
  const clientCheck = checkDashboardAccess(requiredRoles, userRoles);

  if (!clientCheck.hasAccess) {
    return clientCheck;
  }

  // Optional: Verify with backend for additional security
  if (userId) {
    try {
      const result = await apiPost<RbacCheckResult>(
        '/api/rbac/check',
        {
          resource: 'dashboard',
          action: 'view',
          roles: userRoles,
          userId,
        },
        {
          retries: 1,
          retryDelay: 500,
        },
      );

      return result;
    } catch (error) {
      // If backend check fails, fallback to client-side result
      if (error instanceof ApiClientError && error.status !== 401) {
        console.warn('Backend RBAC check failed, using client-side result:', error);
      }
      // Return client-side result
      return clientCheck;
    }
  }

  return clientCheck;
}

/**
 * Check if user can view a bar component
 * Fully integrated with backend RbacService
 */
export async function canViewBar(
  barId: string,
  userRole: string,
  surface?: string,
  userId?: string,
): Promise<boolean> {
  try {
    const result = await apiPost<{ allowed: boolean }>(
      `/api/rbac/bar/${barId}`,
      {
        role: userRole,
        surface,
        userId,
      },
      {
        retries: 2,
        retryDelay: 500,
      },
    );

    return result.allowed ?? false;
  } catch (error) {
    // Fallback behavior based on error type
    if (error instanceof ApiClientError) {
      // 401/403 = no access
      if (error.status === 401 || error.status === 403) {
        return false;
      }
      // Other errors = allow (graceful degradation)
      console.warn('RBAC bar check failed, allowing access:', error);
      return true;
    }

    // Unknown error = allow (graceful degradation)
    console.error('Failed to check bar access:', error);
    return true;
  }
}

/**
 * Check if user can perform an action on a bar
 * Fully integrated with backend RbacService.checkBarAction
 */
export async function checkBarAction(
  barId: string,
  actionId: string,
  userRole: string,
  screenId?: string,
  service?: string,
  userId?: string,
): Promise<{
  allowed: boolean;
  stepUpRequired?: boolean;
  stepUpReason?: string;
}> {
  try {
    const result = await apiPost<{
      allowed: boolean;
      stepUpRequired?: boolean;
      stepUpReason?: string;
    }>(
      `/api/rbac/bar/${barId}/action/${actionId}`,
      {
        role: userRole,
        screenId,
        service,
        userId,
      },
      {
        retries: 2,
        retryDelay: 500,
      },
    );

    return result;
  } catch (error) {
    // Fallback behavior based on error type
    if (error instanceof ApiClientError) {
      // 401/403 = deny access
      if (error.status === 401 || error.status === 403) {
        return { allowed: false };
      }
      // Other errors = deny (secure by default)
      console.warn('RBAC bar action check failed, denying access:', error);
      return { allowed: false };
    }

    // Unknown error = deny (secure by default)
    console.error('Failed to check bar action:', error);
    return { allowed: false };
  }
}
