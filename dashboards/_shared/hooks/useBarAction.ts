/**
 * Hook for handling bar actions with RBAC and Step-Up checks
 */

import { useState, useCallback } from 'react';
import { rbacService } from '../services/rbac.service';
import { stepUpService } from '../services/stepup.service';

interface UseBarActionOptions {
  barId: string;
  actionId: string;
  userRole: string;
  screenId?: string;
  service?: string;
  onAction?: () => Promise<void> | void;
  onStepUpRequired?: (action: string, reason: string) => void;
}

export const useBarAction = (options: UseBarActionOptions) => {
  const { barId, actionId, userRole, screenId, service, onAction, onStepUpRequired } = options;
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Check RBAC permission
      const permission = await rbacService.checkBarAction(
        barId,
        actionId,
        userRole,
        screenId,
        service,
      );

      if (!permission.allowed) {
        setError('You do not have permission to perform this action');
        setIsLoading(false);
        return;
      }

      // Check if step-up is required
      if (permission.stepUpRequired) {
        const requirement = await stepUpService.requireStepUp(barId, actionId, userRole);

        if (requirement) {
          // Trigger step-up modal
          if (onStepUpRequired) {
            onStepUpRequired(requirement.action, requirement.reason);
          }
          setIsLoading(false);
          return;
        }

        // Verify session is still valid
        if (!stepUpService.isSessionValid(actionId)) {
          setError('Step-up session expired. Please try again.');
          setIsLoading(false);
          return;
        }
      }

      // Execute action
      if (onAction) {
        await onAction();
      }
    } catch (err) {
      console.error('Bar action failed:', err);
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setIsLoading(false);
    }
  }, [barId, actionId, userRole, screenId, service, onAction, onStepUpRequired]);

  return {
    execute,
    isLoading,
    error,
  };
};
