import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { PiiMasker } from '../../infrastructure/utils/pii-masker.util';

/**
 * PII Masking Interceptor
 *
 * Masks sensitive PII data in API responses based on user role.
 * - User role: masks contact_phone and location.address in reports
 * - Admin/Support: can see full data
 */
@Injectable()
export class PiiMaskInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // From JWT payload
    const isAdmin = user?.roles?.includes('admin');
    const isSupport = user?.roles?.includes('support');

    return next.handle().pipe(
      map((data) => {
        // Admin and Support can see full data
        if (isAdmin || isSupport) {
          return data;
        }

        // Mask PII for regular users
        return this.maskResponse(data);
      }),
    );
  }

  private maskResponse(data: unknown): unknown {
    if (Array.isArray(data)) {
      return data.map((item) => this.maskItem(item));
    }

    if (data && typeof data === 'object') {
      return this.maskItem(data);
    }

    return data;
  }

  private maskItem(item: unknown): unknown {
    if (!item || typeof item !== 'object') {
      return item;
    }

    const masked = { ...(item as Record<string, unknown>) };

    // Mask contact_phone
    if ('contact_phone' in masked && typeof masked.contact_phone === 'string') {
      masked.contact_phone = PiiMasker.maskPhone(masked.contact_phone);
    }

    // Mask location.address
    if ('location' in masked && masked.location && typeof masked.location === 'object') {
      const location = masked.location as Record<string, unknown>;
      if ('address' in location && typeof location.address === 'string') {
        masked.location = {
          ...location,
          address: PiiMasker.maskAddress(location.address),
        };
      }
    }

    // Mask reports in arrays
    if ('reports' in masked && Array.isArray(masked.reports)) {
      masked.reports = masked.reports.map((report: unknown) => this.maskItem(report));
    }

    // Mask matches in arrays
    if ('matches' in masked && Array.isArray(masked.matches)) {
      masked.matches = masked.matches.map((match: unknown) => this.maskItem(match));
    }

    return masked;
  }
}

