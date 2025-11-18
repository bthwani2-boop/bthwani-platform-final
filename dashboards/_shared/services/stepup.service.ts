/**
 * Step-Up Authentication Service
 * 
 * Manages step-up authentication for sensitive actions
 * Integrates with backend StepUpGuard
 */

export interface StepUpRequest {
  action: string;
  reason: string;
  barId?: string;
  actionId?: string;
}

export interface StepUpResponse {
  success: boolean;
  token?: string;
  expiresAt?: number;
  error?: string;
}

export interface StepUpSession {
  verified: boolean;
  timestamp: number;
  expiresAt: number;
  action: string;
  reason: string;
}

export class StepUpService {
  private session: StepUpSession | null = null;
  private readonly SESSION_DURATION = 5 * 60 * 1000; // 5 minutes

  /**
   * Request step-up authentication
   */
  async requestStepUp(request: StepUpRequest): Promise<StepUpResponse> {
    try {
      const response = await fetch('/api/auth/stepup/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        return {
          success: false,
          error: error.detail || 'Step-up request failed',
        };
      }

      const data = await response.json();
      return {
        success: true,
        token: data.token,
        expiresAt: data.expiresAt,
      };
    } catch (error) {
      console.error('Step-up request failed:', error);
      return {
        success: false,
        error: 'Network error',
      };
    }
  }

  /**
   * Verify step-up token
   */
  async verifyStepUp(token: string, request: StepUpRequest): Promise<boolean> {
    try {
      const response = await fetch('/api/auth/stepup/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          action: request.action,
          reason: request.reason,
        }),
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();

      // Store session
      this.session = {
        verified: true,
        timestamp: Date.now(),
        expiresAt: Date.now() + this.SESSION_DURATION,
        action: request.action,
        reason: request.reason,
      };

      // Store in localStorage for persistence
      localStorage.setItem('stepup_session', JSON.stringify(this.session));

      return true;
    } catch (error) {
      console.error('Step-up verification failed:', error);
      return false;
    }
  }

  /**
   * Check if step-up is required for action
   */
  async isStepUpRequired(
    barId: string,
    actionId: string,
    userRole: string,
  ): Promise<{ required: boolean; reason?: string; dualSign?: boolean }> {
    try {
      // Check with RBAC service
      const { rbacService } = await import('./rbac.service');
      const permission = await rbacService.checkBarAction(barId, actionId, userRole);

      return {
        required: permission.stepUpRequired,
        reason: permission.stepUpReason,
        dualSign: permission.dualSignRequired,
      };
    } catch (error) {
      console.error('Failed to check step-up requirement:', error);
      return { required: false };
    }
  }

  /**
   * Check if current session is valid
   */
  isSessionValid(action?: string): boolean {
    // Try to load from localStorage first
    if (!this.session) {
      const stored = localStorage.getItem('stepup_session');
      if (stored) {
        try {
          this.session = JSON.parse(stored);
        } catch {
          this.session = null;
        }
      }
    }

    if (!this.session || !this.session.verified) {
      return false;
    }

    // Check expiration
    if (Date.now() > this.session.expiresAt) {
      this.clearSession();
      return false;
    }

    // Check action match if provided
    if (action && this.session.action !== action) {
      return false;
    }

    return true;
  }

  /**
   * Clear step-up session
   */
  clearSession(): void {
    this.session = null;
    localStorage.removeItem('stepup_session');
  }

  /**
   * Get current session
   */
  getSession(): StepUpSession | null {
    if (this.isSessionValid()) {
      return this.session;
    }
    return null;
  }

  /**
   * Require step-up for action (triggers modal)
   */
  async requireStepUp(
    barId: string,
    actionId: string,
    userRole: string,
  ): Promise<{ action: string; reason: string; dualSign?: boolean } | null> {
    const requirement = await this.isStepUpRequired(barId, actionId, userRole);

    if (!requirement.required) {
      return null;
    }

    // Check if session is still valid
    if (this.isSessionValid(actionId)) {
      return null; // Already verified
    }

    return {
      action: actionId,
      reason: requirement.reason || 'This action requires additional authentication',
      dualSign: requirement.dualSign,
    };
  }
}

// Singleton instance
export const stepUpService = new StepUpService();

