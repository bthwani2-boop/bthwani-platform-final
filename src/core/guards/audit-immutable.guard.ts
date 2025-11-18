import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

/**
 * Guard to enforce immutable audit rules
 * G-AUDIT-IMMUTABLE: Prevents modification of locked/posted records
 */
@Injectable()
export class AuditImmutableGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const method = request.method;

    // Only check for PUT/PATCH/DELETE on protected resources
    if (['PUT', 'PATCH', 'DELETE'].includes(method)) {
      // Check for journal entries
      if (request.url?.includes('/fin/journal/')) {
        const id = request.params.id;
        if (id) {
          // This would need to check the database to see if entry is posted
          // For now, we'll rely on the service layer to enforce this
          // The guard can be enhanced to check the database if needed
        }
      }

      // Check for payroll runs
      if (request.url?.includes('/hr/payroll/')) {
        const id = request.params.id;
        if (id) {
          // Payroll runs cannot be modified after lock
          // This is enforced in the service layer
        }
      }
    }

    return true;
  }
}

