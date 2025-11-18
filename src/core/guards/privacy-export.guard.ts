import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

/**
 * Guard to enforce privacy export rules
 * G-PRIVACY-EXPORT: Ensures masked exports by default
 */
@Injectable()
export class PrivacyExportGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const body = request.body;

    // Check for export endpoints
    if (
      (request.url?.includes('/export') || request.url?.includes('/fin/export')) &&
      request.method === 'POST'
    ) {
      // If privacy_level is explicitly set to 'full', require step-up
      if (body.privacy_level === 'full') {
        const user = (request as any).user;
        if (!user?.stepUpVerified) {
          throw new ForbiddenException({
            type: 'https://api.bthwani.com/problems/privacy-export-violation',
            title: 'Privacy Export Violation',
            status: 403,
            code: 'G-PRIVACY-EXPORT',
            detail: 'Unmasked exports require step-up authentication',
          });
        }
      }

      // Default to masked if not specified
      if (!body.privacy_level) {
        body.privacy_level = 'masked';
      }
    }

    return true;
  }
}

