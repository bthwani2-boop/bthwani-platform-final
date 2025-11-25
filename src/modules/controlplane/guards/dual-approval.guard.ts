import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuditLogRepository } from '../../../../services/srv-controlplane/src/infrastructure/repositories/audit-log.repository';
import { ApprovalStatus, ChangeType } from '../../../../services/srv-controlplane/src/domain';

export interface ApprovalRequirement {
  requiresDualApproval: boolean;
  requiredApprovers: string[];
  approvalDeadline?: Date;
}

@Injectable()
export class DualApprovalGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private auditLogRepository: AuditLogRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const changeType = this.reflector.get<ChangeType>(
      'changeType',
      context.getHandler()
    );

    // If no change type is set, allow access
    if (!changeType) {
      return true;
    }

    // Check if operation requires dual approval
    if (this.requiresDualApproval(changeType)) {
      const userId = this.getUserId(request);
      if (!userId) {
        throw new ForbiddenException('User authentication required');
      }

      // Create or get approval workflow
      const approvalRequired = await this.checkApprovalRequirements(
        changeType,
        userId,
        request
      );

      if (approvalRequired.requiresDualApproval) {
        // Check if user has already approved this change
        const hasApproved = await this.hasUserApproved(userId, request);
        if (!hasApproved) {
          // Start approval workflow
          await this.startApprovalWorkflow(changeType, userId, request);
          throw new ForbiddenException(
            'This change requires dual approval. Approval workflow has been initiated.'
          );
        }

        // Check if all required approvals are obtained
        const allApproved = await this.checkAllApprovalsObtained(request);
        if (!allApproved) {
          throw new ForbiddenException(
            'This change requires additional approvals before proceeding.'
          );
        }
      }
    }

    return true;
  }

  private requiresDualApproval(changeType: ChangeType): boolean {
    // Define which change types require dual approval
    const dualApprovalTypes: ChangeType[] = [
      ChangeType.UPDATE, // Updates to runtime variables
      ChangeType.TOGGLE, // Feature flag toggles
      ChangeType.ROLLOUT, // Feature flag rollouts
    ];

    return dualApprovalTypes.includes(changeType);
  }

  private getUserId(request: Request): string | null {
    return request.user?.id || request.headers['x-user-id'] as string || null;
  }

  private async checkApprovalRequirements(
    changeType: ChangeType,
    userId: string,
    request: Request
  ): Promise<ApprovalRequirement> {
    // Determine approval requirements based on change type and context
    const requirements: ApprovalRequirement = {
      requiresDualApproval: false,
      requiredApprovers: [],
    };

    // Financial changes always require dual approval
    if (this.isFinancialChange(changeType, request)) {
      requirements.requiresDualApproval = true;
      requirements.requiredApprovers = await this.getFinanceApprovers();
      requirements.approvalDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    }

    // Security changes require dual approval
    else if (this.isSecurityChange(changeType, request)) {
      requirements.requiresDualApproval = true;
      requirements.requiredApprovers = await this.getSecurityApprovers();
      requirements.approvalDeadline = new Date(Date.now() + 12 * 60 * 60 * 1000); // 12 hours
    }

    // High-impact operational changes
    else if (this.isHighImpactChange(changeType, request)) {
      requirements.requiresDualApproval = true;
      requirements.requiredApprovers = await this.getOpsApprovers();
      requirements.approvalDeadline = new Date(Date.now() + 4 * 60 * 60 * 1000); // 4 hours
    }

    return requirements;
  }

  private isFinancialChange(changeType: ChangeType, request: Request): boolean {
    // Check if the change affects financial configurations
    const financialVars = [
      'VAR_WLT_PROVIDER',
      'VAR_DSH_FEE',
      'VAR_ARB_ESCROW',
      'VAR_VENDOR_SETTLEMENT'
    ];

    const body = request.body || {};
    const varKey = body.varKey || body.flagKey || '';

    return financialVars.some(financialVar =>
      varKey.includes(financialVar) || varKey.startsWith('VAR_') && (
        varKey.includes('FEE') ||
        varKey.includes('PRICE') ||
        varKey.includes('PAYMENT') ||
        varKey.includes('SETTLEMENT')
      )
    );
  }

  private isSecurityChange(changeType: ChangeType, request: Request): boolean {
    // Check if the change affects security configurations
    const securityVars = [
      'VAR_API_RATE',
      'VAR_SEC_HEADERS',
      'VAR_ENCRYPTION',
      'VAR_AUTH'
    ];

    const body = request.body || {};
    const varKey = body.varKey || body.flagKey || '';

    return securityVars.some(securityVar =>
      varKey.includes(securityVar) || varKey.startsWith('VAR_') && (
        varKey.includes('SEC') ||
        varKey.includes('AUTH') ||
        varKey.includes('ENCRYPT') ||
        varKey.includes('CSP')
      )
    );
  }

  private isHighImpactChange(changeType: ChangeType, request: Request): boolean {
    // Check if the change has high operational impact
    const body = request.body || {};
    const rolloutPercentage = body.rolloutPercentage || body.percentage || 0;

    // Major rollouts (>50%) or service toggles
    return rolloutPercentage > 50 || changeType === ChangeType.TOGGLE;
  }

  private async getFinanceApprovers(): Promise<string[]> {
    // In production, this would query user roles/permissions
    return ['finance-lead', 'finance-manager'];
  }

  private async getSecurityApprovers(): Promise<string[]> {
    // In production, this would query user roles/permissions
    return ['security-lead', 'security-manager'];
  }

  private async getOpsApprovers(): Promise<string[]> {
    // In production, this would query user roles/permissions
    return ['ops-lead', 'platform-manager'];
  }

  private async hasUserApproved(userId: string, request: Request): Promise<boolean> {
    // Check if user has already approved this specific change
    // This would check against approval workflow records
    const changeId = this.getChangeId(request);
    if (!changeId) return false;

    const approvals = await this.auditLogRepository.getEntityHistory('approval', changeId);
    return approvals.some(log =>
      log.approval_status === ApprovalStatus.APPROVED &&
      log.user_id === userId
    );
  }

  private async checkAllApprovalsObtained(request: Request): Promise<boolean> {
    // Check if all required approvals have been obtained
    const changeId = this.getChangeId(request);
    if (!changeId) return false;

    // This would check the approval workflow status
    // For now, return true for single approval
    return true;
  }

  private async startApprovalWorkflow(
    changeType: ChangeType,
    userId: string,
    request: Request
  ): Promise<void> {
    // Create approval workflow record
    const changeId = this.generateChangeId();
    const reason = `Automated approval required for ${changeType} operation`;

    await this.auditLogRepository.logChange(
      'approval',
      changeId,
      changeType,
      null,
      { status: 'pending', requestedBy: userId },
      reason,
      userId,
      'EDITOR',
      ApprovalStatus.PENDING
    );
  }

  private getChangeId(request: Request): string | null {
    // Extract change ID from request (could be from URL params, body, etc.)
    const body = request.body || {};
    return body.changeId || request.params.id || null;
  }

  private generateChangeId(): string {
    return `approval_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Decorator to mark handlers that require approval workflows
export const RequireApproval = (changeType: ChangeType) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata('changeType', changeType, descriptor.value);
  };
};
