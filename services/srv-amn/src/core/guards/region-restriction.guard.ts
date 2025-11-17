import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { RuntimeVariablesService } from '@shared/services/runtime-variables.service';

/**
 * Region Restriction Guard for AMN Service
 * 
 * Ensures that trips/quotes are only created in allowed regions.
 * Uses VAR_AMN_ALLOWED_REGIONS with Control priority: Zone > City > Region > Global
 * 
 * Guard: G-AMN-REGION-RESTRICTION
 */
@Injectable()
export class RegionRestrictionGuard implements CanActivate {
  constructor(
    private readonly runtimeVars: RuntimeVariablesService,
    private readonly logger: LoggerService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const body = request.body;

    // Extract location from request (pickup_location or location)
    const location = body?.pickup_location || body?.location;
    if (!location) {
      // If no location in body, allow (will be validated in service layer)
      return true;
    }

    // Extract city/region from location
    const cityCode = (location as { city?: string })?.city;
    const regionCode = (location as { region?: string })?.region;

    if (!cityCode && !regionCode) {
      // If no city/region specified, allow (will be validated in service layer)
      return true;
    }

    try {
      // Get allowed regions with Control priority: Zone > City > Region > Global
      const varOptions: { city?: string; region?: string; defaultValue: string } = {
        defaultValue: '[]',
      };
      if (cityCode) {
        varOptions.city = cityCode;
      }
      if (regionCode) {
        varOptions.region = regionCode;
      }
      const allowedRegions = await this.runtimeVars.getVar('VAR_AMN_ALLOWED_REGIONS', varOptions);

      let allowedRegionsArray: string[] = [];
      if (typeof allowedRegions === 'string') {
        try {
          allowedRegionsArray = JSON.parse(allowedRegions);
        } catch {
          this.logger.warn('Invalid VAR_AMN_ALLOWED_REGIONS format', { allowedRegions });
          return true; // Fail open if config is invalid
        }
      } else if (Array.isArray(allowedRegions)) {
        allowedRegionsArray = allowedRegions;
      }

      // If no restrictions configured, allow
      if (allowedRegionsArray.length === 0) {
        return true;
      }

      // Check if city or region is in allowed list
      const isAllowed = cityCode
        ? allowedRegionsArray.includes(cityCode.toLowerCase())
        : regionCode
          ? allowedRegionsArray.includes(regionCode.toLowerCase())
          : false;

      if (!isAllowed) {
        this.logger.warn('AMN region restriction violation', {
          cityCode,
          regionCode,
          allowedRegions: allowedRegionsArray,
        });

        throw new BadRequestException({
          type: 'https://errors.bthwani.com/amn/region_not_allowed',
          title: 'Region Not Allowed',
          status: 400,
          code: 'AMN-400-REGION-NOT-ALLOWED',
          detail: `خدمة أماني غير متاحة في هذه المنطقة. المناطق المتاحة: ${allowedRegionsArray.join(', ')}`,
        });
      }

      return true;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.warn('Error checking region restriction', {
        error: error instanceof Error ? error.message : String(error),
        cityCode,
        regionCode,
      });

      // Fail open if there's an error checking restrictions
      return true;
    }
  }
}

