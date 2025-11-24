import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';

export const ROLES_KEY = 'roles';
// يتيح استخدام: @Roles('admin', 'partner', ...)
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class RbacGuard extends JwtAuthGuard implements CanActivate {
  constructor(reflector: Reflector) {
    super(reflector);
  }

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const requiredRoles =
      this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);

    // لو ما في أدوار مطلوبة، نرجع لحارس JWT عادي
    if (!requiredRoles || requiredRoles.length === 0) {
      const base = await super.canActivate(context);
      return !!base;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as { roles?: string[] } | undefined;

    if (!user || !Array.isArray(user.roles)) {
      return false;
    }

    const hasRole = requiredRoles.some((role) =>
      user.roles!.includes(role),
    );

    if (!hasRole) {
      return false;
    }

    const base = await super.canActivate(context);
    return !!base;
  }
}