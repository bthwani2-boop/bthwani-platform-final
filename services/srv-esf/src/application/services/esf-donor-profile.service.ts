import { Injectable, BadRequestException } from '@nestjs/common';
import { EsfDonorProfileRepository } from '../repositories/esf-donor-profile.repository';
import { EsfDonorProfileEntity } from '../entities/esf-donor-profile.entity';
import { UpdateAvailabilityDto } from '../dto/update-availability.dto';
import { LoggerService } from '../../core/services/logger.service';
import { EsfIdentityAdapter } from './esf-identity.adapter';
import { EsfAuditLogger } from './esf-audit-logger.service';

@Injectable()
export class EsfDonorProfileService {
  private readonly cooldownDays: number;

  constructor(
    private readonly donorProfileRepository: EsfDonorProfileRepository,
    private readonly identityAdapter: EsfIdentityAdapter,
    private readonly auditLogger: EsfAuditLogger,
    private readonly logger: LoggerService,
  ) {
    this.cooldownDays = parseInt(process.env.VAR_ESF_DONOR_COOLDOWN_DAYS || '90', 10);
  }

  async getProfile(userId: string): Promise<EsfDonorProfileEntity> {
    let profile = await this.donorProfileRepository.findByUserId(userId);
    if (!profile) {
      profile = new EsfDonorProfileEntity();
      profile.user_id = userId;
      const identityProfile = await this.identityAdapter.getProfile(userId);
      if (identityProfile?.abo_type && identityProfile?.rh_factor) {
        profile.abo_type = identityProfile.abo_type;
        profile.rh_factor = identityProfile.rh_factor;
      }
      profile = await this.donorProfileRepository.create(profile);
    } else {
      const identityProfile = await this.identityAdapter.getProfile(userId);
      if (identityProfile?.abo_type && identityProfile?.rh_factor) {
        if (!profile.abo_type || !profile.rh_factor) {
          profile.abo_type = identityProfile.abo_type;
          profile.rh_factor = identityProfile.rh_factor;
          await this.donorProfileRepository.create(profile);
        }
      }
    }
    return profile;
  }

  async updateAvailability(
    userId: string,
    updateDto: UpdateAvailabilityDto,
    idempotencyKey: string,
  ): Promise<EsfDonorProfileEntity> {
    let profile = await this.donorProfileRepository.findByUserId(userId);
    if (!profile) {
      profile = new EsfDonorProfileEntity();
      profile.user_id = userId;
    }

    const oldValues = {
      is_available: profile.is_available,
      abo_type: profile.abo_type,
      rh_factor: profile.rh_factor,
      city: profile.city,
    };

    if (updateDto.is_available !== undefined) {
      profile.is_available = updateDto.is_available;
    }

    if (updateDto.abo_type !== undefined) {
      profile.abo_type = updateDto.abo_type;
    }

    if (updateDto.rh_factor !== undefined) {
      profile.rh_factor = updateDto.rh_factor;
    }

    // Validation: If setting is_available to true, abo_type and rh_factor must be present
    const finalIsAvailable =
      updateDto.is_available !== undefined ? updateDto.is_available : profile.is_available;
    const finalAboType = updateDto.abo_type !== undefined ? updateDto.abo_type : profile.abo_type;
    const finalRhFactor =
      updateDto.rh_factor !== undefined ? updateDto.rh_factor : profile.rh_factor;

    if (finalIsAvailable && (!finalAboType || !finalRhFactor)) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/esf/missing_blood_type',
        title: 'Missing Blood Type Information',
        status: 400,
        code: 'ESF-400-MISSING-BLOOD-TYPE',
        detail:
          'Blood type (abo_type) and Rh factor (rh_factor) are required when setting is_available to true',
      });
    }

    if (updateDto.city !== undefined) {
      profile.city = updateDto.city;
    }

    if (updateDto.district !== undefined) {
      profile.district = updateDto.district;
    }

    if (updateDto.location !== undefined) {
      // Validate location if provided
      if (
        updateDto.location.lat < -90 ||
        updateDto.location.lat > 90 ||
        updateDto.location.lon < -180 ||
        updateDto.location.lon > 180
      ) {
        throw new BadRequestException({
          type: 'https://errors.bthwani.com/esf/invalid_location',
          title: 'Invalid Location',
          status: 400,
          code: 'ESF-400-INVALID-LOCATION',
          detail: 'Latitude must be between -90 and 90, longitude must be between -180 and 180',
        });
      }
      profile.location = updateDto.location;
    }

    if (profile.abo_type && profile.rh_factor) {
      const identityProfile = await this.identityAdapter.getProfile(userId);
      if (identityProfile?.abo_type && identityProfile?.rh_factor) {
        if (
          identityProfile.abo_type !== profile.abo_type ||
          identityProfile.rh_factor !== profile.rh_factor
        ) {
          this.logger.warn(`Blood type mismatch with identity service for user: ${userId}`,
            userId,
            esfProfile: { abo_type: profile.abo_type, rh_factor: profile.rh_factor },
            identityProfile: {
              abo_type: identityProfile.abo_type,
              rh_factor: identityProfile.rh_factor,
            },
          });
        }
      }
    }

    profile = await this.donorProfileRepository.create(profile);

    await this.auditLogger.log({
      entityType: 'donor_profile',
      entityId: profile.id,
      action: 'update_availability',
      userId,
      oldValues,
      newValues: {
        is_available: profile.is_available,
        abo_type: profile.abo_type,
        rh_factor: profile.rh_factor,
        city: profile.city,
      },
    });

    return profile;
  }

  async applyCooldown(userId: string): Promise<void> {
    const profile = await this.donorProfileRepository.findByUserId(userId);
    if (!profile) {
      return;
    }

    profile.is_available = false;
    profile.last_donation_at = new Date();
    const cooldownUntil = new Date();
    cooldownUntil.setDate(cooldownUntil.getDate() + this.cooldownDays);
    profile.cooldown_until = cooldownUntil;
    profile.cooldown_days = this.cooldownDays;

    await this.donorProfileRepository.create(profile);
  }
}
