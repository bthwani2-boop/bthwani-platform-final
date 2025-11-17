import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { CaptainIdentityAdapter } from '@modules/captain/adapters/captain-identity.adapter';

/**
 * Female Captain Guard for AMN Service
 * 
 * Ensures that only female captains (AMN-eligible) can access AMN endpoints.
 * This guard enforces SSOT requirement: "female captains only" for AMN service.
 * 
 * Guard: G-AMN-FEMALE-ONLY
 */
@Injectable()
export class FemaleCaptainGuard implements CanActivate {
  constructor(
    private readonly identityAdapter: CaptainIdentityAdapter,
    private readonly logger: LoggerService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // From JwtAuthGuard

    if (!user || !user.sub) {
      throw new ForbiddenException({
        type: 'https://errors.bthwani.com/amn/unauthorized',
        title: 'Unauthorized',
        status: 403,
        code: 'AMN-403-UNAUTHORIZED',
        detail: 'Authentication required',
      });
    }

    const captainId = user.sub;

    try {
      // Check AMN eligibility (female only)
      const eligibility = await this.identityAdapter.getCaptainEligibility(captainId);
      
      if (!eligibility.amn.eligible) {
        this.logger.warn('AMN access denied: captain not eligible', {
          captainId,
          reason: eligibility.amn.reason || 'Not female or not approved for AMN',
        });

        throw new ForbiddenException({
          type: 'https://errors.bthwani.com/amn/not_eligible',
          title: 'Not Eligible for AMN Service',
          status: 403,
          code: 'AMN-403-NOT-ELIGIBLE',
          detail: eligibility.amn.reason || 'غير مؤهل لخدمة أماني (يقتصر على الكباتن الإناث فقط)',
        });
      }

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error(
        'Error checking AMN eligibility',
        error instanceof Error ? error.stack : String(error),
        {
          captainId,
        },
      );

      throw new ForbiddenException({
        type: 'https://errors.bthwani.com/amn/eligibility_check_failed',
        title: 'Eligibility Check Failed',
        status: 403,
        code: 'AMN-403-ELIGIBILITY-CHECK-FAILED',
        detail: 'فشل التحقق من الأهلية لخدمة أماني',
      });
    }
  }
}

