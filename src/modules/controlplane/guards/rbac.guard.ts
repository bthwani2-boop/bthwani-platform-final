import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

export enum UserRole {
  VIEWER = 'VIEWER',
  EDITOR = 'EDITOR',
  APPROVER = 'APPROVER',
  ADMIN = 'ADMIN',
}

export enum Permission {
  // Runtime Variables
  RUNTIME_VAR_READ = 'runtime_var:read',
  RUNTIME_VAR_CREATE = 'runtime_var:create',
  RUNTIME_VAR_UPDATE = 'runtime_var:update',
  RUNTIME_VAR_DELETE = 'runtime_var:delete',

  // Feature Flags
  FEATURE_FLAG_READ = 'feature_flag:read',
  FEATURE_FLAG_CREATE = 'feature_flag:create',
  FEATURE_FLAG_UPDATE = 'feature_flag:update',
  FEATURE_FLAG_TOGGLE = 'feature_flag:toggle',
  FEATURE_FLAG_DELETE = 'feature_flag:delete',

  // Providers
  PROVIDER_READ = 'provider:read',
  PROVIDER_CREATE = 'provider:create',
  PROVIDER_UPDATE = 'provider:update',
  PROVIDER_DELETE = 'provider:delete',

  // Audit
  AUDIT_READ = 'audit:read',

  // Approvals
  APPROVAL_REVIEW = 'approval:review',
  APPROVAL_APPROVE = 'approval:approve',
  APPROVAL_REJECT = 'approval:reject',
}

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.VIEWER]: [
    Permission.RUNTIME_VAR_READ,
    Permission.FEATURE_FLAG_READ,
    Permission.PROVIDER_READ,
    Permission.AUDIT_READ,
  ],
  [UserRole.EDITOR]: [
    ...ROLE_PERMISSIONS[UserRole.VIEWER],
    Permission.RUNTIME_VAR_CREATE,
    Permission.RUNTIME_VAR_UPDATE,
    Permission.FEATURE_FLAG_CREATE,
    Permission.FEATURE_FLAG_UPDATE,
    Permission.FEATURE_FLAG_TOGGLE,
  ],
  [UserRole.APPROVER]: [
    ...ROLE_PERMISSIONS[UserRole.EDITOR],
    Permission.APPROVAL_REVIEW,
    Permission.APPROVAL_APPROVE,
    Permission.APPROVAL_REJECT,
  ],
  [UserRole.ADMIN]: [
    ...ROLE_PERMISSIONS[UserRole.APPROVER],
    Permission.RUNTIME_VAR_DELETE,
    Permission.FEATURE_FLAG_DELETE,
    Permission.PROVIDER_DELETE,
    Permission.PROVIDER_UPDATE,
    Permission.PROVIDER_CREATE,
  ],
};

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const requiredPermissions = this.reflector.get<Permission[]>(
      'permissions',
      context.getHandler()
    );

    // If no permissions are required, allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const userRole = this.getUserRole(request);
    if (!userRole) {
      throw new ForbiddenException('User role not found');
    }

    const userPermissions = ROLE_PERMISSIONS[userRole] || [];

    // Check if user has all required permissions
    const hasAllPermissions = requiredPermissions.every(permission =>
      userPermissions.includes(permission)
    );

    if (!hasAllPermissions) {
      throw new ForbiddenException(
        `Insufficient permissions. Required: ${requiredPermissions.join(', ')}`
      );
    }

    return true;
  }

  private getUserRole(request: Request): UserRole | null {
    // Extract user role from request (JWT token, session, etc.)
    // This should be implemented based on your authentication system
    const role = request.user?.role ||
                 request.headers['x-user-role'] as string ||
                 null;

    if (!role) return null;

    // Validate role
    return Object.values(UserRole).includes(role as UserRole)
      ? role as UserRole
      : null;
  }
}

// Decorator to specify required permissions for a handler
export const RequirePermissions = (...permissions: Permission[]) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata('permissions', permissions, descriptor.value);
  };
};

// Decorator for specific permission combinations
export const RequireViewerPermissions = () =>
  RequirePermissions(Permission.RUNTIME_VAR_READ, Permission.FEATURE_FLAG_READ);

export const RequireEditorPermissions = () =>
  RequirePermissions(
    Permission.RUNTIME_VAR_READ,
    Permission.RUNTIME_VAR_CREATE,
    Permission.RUNTIME_VAR_UPDATE,
    Permission.FEATURE_FLAG_READ,
    Permission.FEATURE_FLAG_CREATE,
    Permission.FEATURE_FLAG_UPDATE,
    Permission.FEATURE_FLAG_TOGGLE
  );

export const RequireApproverPermissions = () =>
  RequirePermissions(
    ...ROLE_PERMISSIONS[UserRole.APPROVER]
  );

export const RequireAdminPermissions = () =>
  RequirePermissions(
    ...ROLE_PERMISSIONS[UserRole.ADMIN]
  );
