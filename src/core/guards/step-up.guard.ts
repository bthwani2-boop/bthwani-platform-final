import { Injectable, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { OpaGuardService } from '../../../shared/src/services/opa-guard.service';
import { safeLogger } from '../../../shared/src/logging/safeLogger';

@Injectable()
export class StepUpGuard extends JwtAuthGuard {
  constructor(
    reflector: Reflector,
    private readonly opaGuard: OpaGuardService,
  ) {
    super(reflector);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // First check if user is authenticated
    const isAuthenticated = await super.canActivate(context);
    if (!isAuthenticated) {
      return false;
    }

    // Get operation context
    const operation = this.getOperationName(context);
    const user = context.switchToHttp().getRequest().user;
    const body = context.switchToHttp().getRequest().body || {};
    const query = context.switchToHttp().getRequest().query || {};

    // Build context for step-up evaluation
    const stepUpContext = {
      amount: body.amount || query.amount,
      record_count: body.record_count || query.record_count,
      contains_financial: this.isFinancialOperation(operation, body),
      contains_pii: this.isPIIOperation(operation, body),
      risk_level: this.assessRiskLevel(operation, body, user),
    };

    try {
      // Check if step-up is required
      const requiresStepUp = await this.opaGuard.requiresStepUp(
        operation,
        user.sub,
        user.roles?.[0] || 'user',
        stepUpContext
      );

      if (requiresStepUp) {
        // Verify step-up authentication
        const isStepUpVerified = this.verifyStepUpAuthentication(user);

        if (!isStepUpVerified) {
          const correlationId = require('crypto').randomUUID();

          safeLogger.warn('Step-up authentication required but not verified', {
            correlation_id: correlationId,
            service: 'AUTH',
            operation_type: 'stepup_verification'
          }, {
            operation,
            user_id: user.sub,
            required_method: this.getRequiredStepUpMethod(operation, stepUpContext)
          });

          throw new ForbiddenException({
            type: 'https://errors.bthwani.com/auth/stepup-required',
            title: 'Step-up Authentication Required',
            status: 403,
            code: 'AUTH-403-STEPUP-REQUIRED',
            detail: 'This operation requires additional authentication',
            step_up_method: this.getRequiredStepUpMethod(operation, stepUpContext),
            trace_id: correlationId,
          });
        }

        safeLogger.info('Step-up authentication verified', {
          correlation_id: require('crypto').randomUUID(),
          service: 'AUTH',
          operation_type: 'stepup_verification'
        }, {
          operation,
          user_id: user.sub,
          method: user.step_up_method
        });
      }

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }

      safeLogger.error('Error during step-up verification', error, {
        correlation_id: require('crypto').randomUUID(),
        service: 'AUTH',
        operation_type: 'stepup_verification'
      }, {
        operation,
        user_id: user.sub
      });

      return false;
    }
  }

  private getOperationName(context: ExecutionContext): string {
    const handler = context.getHandler();
    const controller = context.getClass();

    // Try to get operation name from metadata
    const operationName = this.reflector.get<string>('operation', handler) ||
                         this.reflector.get<string>('operation', controller);

    if (operationName) {
      return operationName;
    }

    // Fallback: construct from controller and method names
    const controllerName = controller.name.replace('Controller', '').toLowerCase();
    const methodName = handler.name.toLowerCase();

    return `${controllerName}_${methodName}`;
  }

  private isFinancialOperation(operation: string, body: any): boolean {
    const financialKeywords = ['payment', 'settlement', 'wallet', 'amount', 'balance', 'transfer'];
    return financialKeywords.some(keyword =>
      operation.includes(keyword) || Object.keys(body).some(key => key.includes(keyword))
    );
  }

  private isPIIOperation(operation: string, body: any): boolean {
    const piiKeywords = ['user', 'email', 'phone', 'address', 'export', 'personal'];
    return piiKeywords.some(keyword =>
      operation.includes(keyword) || Object.keys(body).some(key => key.includes(keyword))
    );
  }

  private assessRiskLevel(operation: string, body: any, user: any): 'low' | 'medium' | 'high' {
    let riskScore = 0;

    // High risk operations
    if (['settlement_approve', 'config_update', 'export_unmasked'].includes(operation)) {
      riskScore += 10;
    }

    // Financial amounts
    const amount = body.amount || 0;
    if (amount > 10000) riskScore += 5;
    if (amount > 50000) riskScore += 5;

    // Bulk operations
    const recordCount = body.record_count || 0;
    if (recordCount > 100) riskScore += 3;
    if (recordCount > 1000) riskScore += 5;

    // User risk level
    if (user?.risk_level === 'high') riskScore += 3;

    if (riskScore >= 10) return 'high';
    if (riskScore >= 5) return 'medium';
    return 'low';
  }

  private verifyStepUpAuthentication(user: any): boolean {
    // Check if step-up was performed
    if (!user.step_up_verified) {
      return false;
    }

    // Check if step-up hasn't expired
    const now = Math.floor(Date.now() / 1000);
    if (user.step_up_expires && now > user.step_up_expires) {
      return false;
    }

    // Check if step-up timestamp is recent (within last 30 minutes by default)
    if (user.step_up_timestamp) {
      const stepUpAge = now - user.step_up_timestamp;
      const maxAge = 30 * 60; // 30 minutes
      if (stepUpAge > maxAge) {
        return false;
      }
    }

    return true;
  }

  private getRequiredStepUpMethod(operation: string, context: any): 'totp' | 'sms' | 'email' | 'webauthn' {
    // High sensitivity operations require TOTP
    if (['settlement_approve', 'config_update', 'bank_account_change'].includes(operation)) {
      return 'totp';
    }

    // High financial amounts require TOTP
    if (context.amount && context.amount > 50000) {
      return 'totp';
    }

    // Large bulk operations require TOTP
    if (context.record_count && context.record_count > 1000) {
      return 'totp';
    }

    // PII operations require SMS by default
    if (context.contains_pii) {
      return 'sms';
    }

    // Default to SMS for medium-risk operations
    return 'sms';
  }
}