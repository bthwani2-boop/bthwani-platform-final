/**
 * RBAC Service for Bars
 * 
 * Provides role-based access control for dashboard bars and actions
 * Integrates with RBAC_MATRIX.csv and backend RBAC system
 */

export interface RbacPermission {
  role: string;
  action: string;
  screenId?: string;
  service?: string;
  stepUpRequired: boolean;
  stepUpReason?: string;
  dualSignRequired?: boolean;
}

export interface BarActionPermission {
  barId: string;
  actionId: string;
  allowed: boolean;
  stepUpRequired: boolean;
  stepUpReason?: string;
  dualSignRequired?: boolean;
}

export class RbacService {
  private rbacMatrix: Map<string, RbacPermission[]> = new Map();
  private initialized = false;

  /**
   * Initialize RBAC matrix from CSV or API
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Try to load from API first
      const response = await fetch('/api/rbac/matrix');
      if (response.ok) {
        const data = await response.json();
        this.loadMatrix(data.permissions || []);
      } else {
        // Fallback to CSV parsing
        await this.loadFromCsv();
      }
    } catch (error) {
      console.error('Failed to load RBAC matrix from API, using CSV fallback:', error);
      await this.loadFromCsv();
    }

    this.initialized = true;
  }

  /**
   * Load RBAC matrix from CSV file
   */
  private async loadFromCsv(): Promise<void> {
    try {
      const response = await fetch('/RBAC_MATRIX.csv');
      const text = await response.text();
      const lines = text.split('\n').slice(1); // Skip header

      const permissions: RbacPermission[] = lines
        .filter((line) => line.trim())
        .map((line) => {
          const [role, action, screenId, service, , , , , stepUpRequired, stepUpReason] =
            line.split(',');

          return {
            role: role.trim(),
            action: action.trim(),
            screenId: screenId?.trim(),
            service: service?.trim(),
            stepUpRequired: stepUpRequired?.trim().toLowerCase() === 'true',
            stepUpReason: stepUpReason?.trim(),
            dualSignRequired: stepUpReason?.includes('dual-sign') || false,
          };
        });

      this.loadMatrix(permissions);
    } catch (error) {
      console.error('Failed to load RBAC matrix from CSV:', error);
    }
  }

  /**
   * Load permissions into memory
   */
  private loadMatrix(permissions: RbacPermission[]): void {
    this.rbacMatrix.clear();

    for (const perm of permissions) {
      const key = this.getPermissionKey(perm.role, perm.action, perm.screenId, perm.service);
      if (!this.rbacMatrix.has(key)) {
        this.rbacMatrix.set(key, []);
      }
      this.rbacMatrix.get(key)!.push(perm);
    }
  }

  /**
   * Generate permission key
   */
  private getPermissionKey(
    role: string,
    action: string,
    screenId?: string,
    service?: string,
  ): string {
    return `${role}:${action}:${screenId || '*'}:${service || '*'}`;
  }

  /**
   * Check if user can perform action on bar
   */
  async checkBarAction(
    barId: string,
    actionId: string,
    userRole: string,
    screenId?: string,
    service?: string,
  ): Promise<BarActionPermission> {
    await this.initialize();

    // Check wildcard permissions first
    const wildcardKey = this.getPermissionKey(userRole, actionId, '*', '*');
    const wildcardPerms = this.rbacMatrix.get(wildcardKey) || [];

    // Check specific permissions
    const specificKey = this.getPermissionKey(userRole, actionId, screenId, service);
    const specificPerms = this.rbacMatrix.get(specificKey) || [];

    // Combine and prioritize specific over wildcard
    const allPerms = [...specificPerms, ...wildcardPerms];

    if (allPerms.length === 0) {
      // Check if role has '*' permission
      const starKey = this.getPermissionKey('*', actionId, screenId, service);
      const starPerms = this.rbacMatrix.get(starKey) || [];

      if (starPerms.length > 0) {
        const perm = starPerms[0];
        return {
          barId,
          actionId,
          allowed: true,
          stepUpRequired: perm.stepUpRequired,
          stepUpReason: perm.stepUpReason,
          dualSignRequired: perm.dualSignRequired,
        };
      }

      // Default: deny if no permission found
      return {
        barId,
        actionId,
        allowed: false,
        stepUpRequired: false,
      };
    }

    const perm = allPerms[0]; // Use first matching permission
    return {
      barId,
      actionId,
      allowed: true,
      stepUpRequired: perm.stepUpRequired,
      stepUpReason: perm.stepUpReason,
      dualSignRequired: perm.dualSignRequired,
    };
  }

  /**
   * Check if user can view bar
   */
  async canViewBar(barId: string, userRole: string, surface?: string): Promise<boolean> {
    await this.initialize();

    // Load bar configuration from registry
    try {
      const registryResponse = await fetch('/dashboards/_shared/BARS_REGISTRY.json');
      const registry = await registryResponse.json();
      const barConfig = registry.bars_index[barId];

      if (!barConfig) return false;

      // Check surface scope
      if (surface && !barConfig.surface_scope.includes(surface)) {
        return false;
      }

      // Check RBAC roles
      const rbacRoles = barConfig.rbac_roles || [];
      if (rbacRoles.includes('*')) return true;
      if (rbacRoles.includes(userRole)) return true;

      return false;
    } catch (error) {
      console.error('Failed to check bar visibility:', error);
      return false;
    }
  }

  /**
   * Get all allowed actions for a bar
   */
  async getAllowedActions(
    barId: string,
    userRole: string,
    screenId?: string,
    service?: string,
  ): Promise<string[]> {
    await this.initialize();

    try {
      const registryResponse = await fetch('/dashboards/_shared/BARS_REGISTRY.json');
      const registry = await registryResponse.json();
      const barConfig = registry.bars_index[barId];

      if (!barConfig) return [];

      const allowedActions: string[] = [];

      // Load bar spec for actions
      const specResponse = await fetch('/BARS_SPEC.json');
      const spec = await specResponse.json();
      const bar = spec.bars.find((b: any) => b.id === barId);

      if (!bar) return [];

      for (const action of bar.actions || []) {
        const permission = await this.checkBarAction(
          barId,
          action.id,
          userRole,
          screenId,
          service,
        );

        if (permission.allowed) {
          allowedActions.push(action.id);
        }
      }

      return allowedActions;
    } catch (error) {
      console.error('Failed to get allowed actions:', error);
      return [];
    }
  }
}

// Singleton instance
export const rbacService = new RbacService();

