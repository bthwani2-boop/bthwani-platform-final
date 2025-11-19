import { Injectable, BadRequestException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { ConfigService } from '@nestjs/config';

/**
 * Family/Mahram Validator Service
 *
 * Validates family mode and mahram requirements for AMN trips.
 * SSOT requirements:
 * - Family mode: families only
 * - Mahram required: mahram must be present
 * - Max male age: 14 years (males above 14 not allowed without mahram)
 *
 * Guard: G-AMN-FAMILY-MAHRAM
 */
@Injectable()
export class FamilyMahramValidatorService {
  private readonly maxMaleAgeWithoutMahram: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.maxMaleAgeWithoutMahram = parseInt(
      process.env.VAR_AMN_MAX_MALE_AGE_WITHOUT_MAHRAM || '14',
      10,
    );
  }

  /**
   * Validate family/mahram requirements for trip creation
   */
  async validateFamilyMahram(
    passengerId: string,
    preferences?: {
      family_mode?: boolean;
      mahram_required?: boolean;
      family_members?: Array<{ user_id: string; age?: number; gender?: 'male' | 'female' }>;
    },
  ): Promise<void> {
    if (!preferences) {
      return; // No preferences = no validation needed
    }

    const { family_mode, mahram_required, family_members } = preferences;

    // If family mode is enabled, validate family members
    if (family_mode) {
      if (!family_members || family_members.length === 0) {
        throw new BadRequestException({
          type: 'https://errors.bthwani.com/amn/family_members_required',
          title: 'Family Members Required',
          status: 400,
          code: 'AMN-400-FAMILY-MEMBERS-REQUIRED',
          detail: 'يجب تحديد أفراد العائلة عند تفعيل وضع العائلة',
        });
      }

      // Validate male ages (max 14 without mahram)
      if (mahram_required) {
        // If mahram is required, validate mahram relationship
        // NOTE: Future enhancement - integrate with IDENTITY service to verify mahram relationships
        // For v1, we rely on passenger declaration and age validation
        // When IDENTITY service provides relationship verification API, integrate here
        this.logger.debug(
          'Mahram required - relationship verification pending IDENTITY service integration',
          {
            passengerId,
            familyMembersCount: family_members.length,
          },
        );
      } else {
        // If mahram not required, check male ages
        const males = family_members.filter((m) => m.gender === 'male');
        for (const male of males) {
          if (male.age && male.age > this.maxMaleAgeWithoutMahram) {
            throw new BadRequestException({
              type: 'https://errors.bthwani.com/amn/male_age_exceeded',
              title: 'Male Age Exceeded',
              status: 400,
              code: 'AMN-400-MALE-AGE-EXCEEDED',
              detail: `الذكور فوق ${this.maxMaleAgeWithoutMahram} سنة يحتاجون محرم. العمر: ${male.age}`,
            });
          }
        }
      }
    }

    // If mahram_required is true but family_mode is false, it's invalid
    if (mahram_required && !family_mode) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/mahram_requires_family_mode',
        title: 'Mahram Requires Family Mode',
        status: 400,
        code: 'AMN-400-MAHRAM-REQUIRES-FAMILY-MODE',
        detail: 'يجب تفعيل وضع العائلة عند طلب المحرم',
      });
    }
  }

  /**
   * Get max male age without mahram
   */
  getMaxMaleAgeWithoutMahram(): number {
    return this.maxMaleAgeWithoutMahram;
  }
}
