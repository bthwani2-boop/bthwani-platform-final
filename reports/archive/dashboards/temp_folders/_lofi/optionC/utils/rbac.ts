/**
 * Client-side RBAC helper for dashboard access control
 * This is a simplified version that can be connected to the backend RBAC service
 */

import { fetchClient } from '@bthwani/http-core';

export interface RbacCheckResult {
  hasAccess: boolean;
  warning?: string;
  stepUpRequired?: boolean;
  stepUpReason?: string;
}

/**
 * Check if user has access to a dashboard based on required roles
 */
export function checkDashboardAccess(
  requiredRoles: string[] | undefined,
  userRoles: string[],
): RbacCheckResult {
  // If no roles required, allow access
  if (!requiredRoles || requiredRoles.length === 0) {
    return { hasAccess: true };
  }

  // Check if user has at least one required role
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
 * Check if user can view a bar component
 * This can be connected to the backend RbacService.canViewBar method
 */
export async function canViewBar(
  barId: string,
  userRole: string,
  surface?: string,
): Promise<boolean> {
  // Default implementation - can be replaced with API call
  // TODO: Connect to backend RbacService
  try {
    const data = await fetchClient<{ allowed?: boolean }>(`/api/rbac/bar/${barId}`, {
      method: 'POST',
      body: JSON.stringify({ role: userRole, surface }),
    });

      return data.allowed ?? false;
  } catch (error) {
    console.error('Failed to check bar access:', error);
  }

  // Fallback: allow if no backend available
  return true;
}

/**
 * Check if user can perform an action on a bar
 */
export async function checkBarAction(
  barId: string,
  actionId: string,
  userRole: string,
  screenId?: string,
  service?: string,
): Promise<{
  allowed: boolean;
  stepUpRequired?: boolean;
  stepUpReason?: string;
}> {
  // Default implementation - can be replaced with API call
  // TODO: Connect to backend RbacService.checkBarAction
  try {
    return await fetchClient<{
      allowed: boolean;
      stepUpRequired?: boolean;
      stepUpReason?: string;
    }>(`/api/rbac/bar/${barId}/action/${actionId}`, {
      method: 'POST',
      body: JSON.stringify({ role: userRole, screenId, service }),
    });
  } catch (error) {
    console.error('Failed to check bar action:', error);
  }

  // Fallback: deny if no backend available
  return { allowed: false };
}
