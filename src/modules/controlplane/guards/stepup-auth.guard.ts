import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { CONTROL_PLANE_CONFIG } from '../../../../services/srv-controlplane/src/config';
import { SensitivityLevel } from '../../../../services/srv-controlplane/src/domain';

export interface StepupSession {
  id: string;
  userId: string;
  token: string;
  purpose: string;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
}

@Injectable()
export class StepupAuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const sensitivityLevel = this.reflector.get<SensitivityLevel>(
      'sensitivityLevel',
      context.getHandler()
    );

    // If no sensitivity level is set, allow access
    if (!sensitivityLevel) {
      return true;
    }

    // Check if operation requires step-up authentication
    if (this.requiresStepup(sensitivityLevel)) {
      const userId = this.getUserId(request);
      if (!userId) {
        throw new UnauthorizedException('User authentication required');
      }

      // Check for valid step-up session
      const stepupToken = this.extractStepupToken(request);
      if (!stepupToken) {
        throw new ForbiddenException(
          'Step-up authentication required for this operation. Please authenticate with additional factors.'
        );
      }

      const isValidStepup = await this.validateStepupSession(userId, stepupToken);
      if (!isValidStepup) {
        throw new ForbiddenException('Invalid or expired step-up authentication token');
      }
    }

    return true;
  }

  private requiresStepup(sensitivityLevel: SensitivityLevel): boolean {
    // Define which sensitivity levels require step-up authentication
    const stepupLevels: SensitivityLevel[] = [
      SensitivityLevel.HIGH,
      SensitivityLevel.CRITICAL
    ];

    return stepupLevels.includes(sensitivityLevel);
  }

  private getUserId(request: Request): string | null {
    // Extract user ID from request (JWT token, session, etc.)
    // This should be implemented based on your authentication system
    return request.user?.id || request.headers['x-user-id'] as string || null;
  }

  private extractStepupToken(request: Request): string | null {
    // Extract step-up token from request headers or body
    return (
      request.headers['x-stepup-token'] as string ||
      request.body?.stepupToken ||
      request.query.stepupToken as string ||
      null
    );
  }

  private async validateStepupSession(userId: string, token: string): Promise<boolean> {
    try {
      // In a real implementation, this would check against a database/cache
      // For now, we'll implement a simple in-memory check
      // TODO: Replace with proper database/cache implementation

      // Mock validation - in production, check against Redis/database
      const now = new Date();
      const sessionKey = `stepup:${userId}:${token}`;

      // This is a placeholder - actual implementation would query Redis/database
      // const session = await this.redis.get(sessionKey);
      // if (!session) return false;

      // const stepupSession: StepupSession = JSON.parse(session);
      // return !stepupSession.used && stepupSession.expiresAt > now;

      // For now, accept any token that matches a pattern
      return /^[A-Za-z0-9]{32}$/.test(token);

    } catch (error) {
      console.error('Step-up validation error:', error);
      return false;
    }
  }
}

// Decorator to mark handlers that require step-up authentication
export const RequireStepup = (level: SensitivityLevel) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata('sensitivityLevel', level, descriptor.value);
  };
};
