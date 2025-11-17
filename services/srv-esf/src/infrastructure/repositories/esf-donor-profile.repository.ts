import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { EsfDonorProfileEntity } from '../entities/esf-donor-profile.entity';
import { BloodType, RhFactor } from '../entities/esf-request.entity';
import { canDonateTo } from '../../domain/esf.types';

@Injectable()
export class EsfDonorProfileRepository {
  constructor(
    @InjectRepository(EsfDonorProfileEntity)
    private readonly repository: EntityRepository<EsfDonorProfileEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(profile: EsfDonorProfileEntity): Promise<EsfDonorProfileEntity> {
    this.em.persist(profile);
    await this.em.flush();
    return profile;
  }

  async findOne(id: string): Promise<EsfDonorProfileEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByUserId(userId: string): Promise<EsfDonorProfileEntity | null> {
    return this.repository.findOne({ user_id: userId });
  }

  async findAvailableDonors(
    requesterAboType: BloodType,
    requesterRhFactor: RhFactor,
    city?: string,
    district?: string,
    options?: { excludeUserIds?: string[]; limit?: number },
  ): Promise<EsfDonorProfileEntity[]> {
    // Fetch all available donors (we'll filter by compatibility in memory)
    const where: Record<string, unknown> = {
      is_available: true,
    };

    if (city) {
      where.city = city;
    }

    if (district) {
      where.district = district;
    }

    if (options?.excludeUserIds && options.excludeUserIds.length > 0) {
      where.user_id = { $nin: options.excludeUserIds };
    }

    const now = new Date();
    const donors = await this.repository.find(where, {
      orderBy: { last_donation_at: 'ASC' },
    });

    // Filter by cooldown and ABO/Rh compatibility
    const filtered = donors.filter((donor) => {
      // Check cooldown
      if (donor.cooldown_until && donor.cooldown_until > now) {
        return false;
      }

      // Check if donor has blood type info
      if (!donor.abo_type || !donor.rh_factor) {
        return false;
      }

      // Check ABO/Rh compatibility
      return canDonateTo(
        donor.abo_type,
        donor.rh_factor,
        requesterAboType,
        requesterRhFactor,
      );
    });

    if (options?.limit) {
      return filtered.slice(0, options.limit);
    }

    return filtered;
  }

  async findAvailableDonorsInRadius(
    requesterAboType: BloodType,
    requesterRhFactor: RhFactor,
    centerLat: number,
    centerLon: number,
    radiusKm: number,
    options?: { excludeUserIds?: string[]; limit?: number },
  ): Promise<EsfDonorProfileEntity[]> {
    // Fetch all available donors with location (we'll filter by compatibility and radius in memory)
    const where: Record<string, unknown> = {
      is_available: true,
    };

    if (options?.excludeUserIds && options.excludeUserIds.length > 0) {
      where.user_id = { $nin: options.excludeUserIds };
    }

    const donors = await this.repository.find(where, {
      orderBy: { last_donation_at: 'ASC' },
    });

    const now = new Date();
    const filtered = donors.filter((donor) => {
      // Check cooldown
      if (donor.cooldown_until && donor.cooldown_until > now) {
        return false;
      }

      // Check if donor has location
      if (!donor.location) return false;

      // Check if donor has blood type info
      if (!donor.abo_type || !donor.rh_factor) {
        return false;
      }

      // Check ABO/Rh compatibility
      if (
        !canDonateTo(
          donor.abo_type,
          donor.rh_factor,
          requesterAboType,
          requesterRhFactor,
        )
      ) {
        return false;
      }

      // Check radius
      const distance = this.calculateDistance(
        centerLat,
        centerLon,
        donor.location.lat,
        donor.location.lon,
      );
      return distance <= radiusKm;
    });

    // Sort by distance (closest first), then by last donation date
    filtered.sort((a, b) => {
      if (!a.location || !b.location) return 0;

      const distanceA = this.calculateDistance(
        centerLat,
        centerLon,
        a.location.lat,
        a.location.lon,
      );
      const distanceB = this.calculateDistance(
        centerLat,
        centerLon,
        b.location.lat,
        b.location.lon,
      );

      // First sort by distance
      if (Math.abs(distanceA - distanceB) > 0.1) {
        return distanceA - distanceB;
      }

      // Then sort by last donation date (older first)
      if (!a.last_donation_at && !b.last_donation_at) return 0;
      if (!a.last_donation_at) return -1;
      if (!b.last_donation_at) return 1;
      return a.last_donation_at.getTime() - b.last_donation_at.getTime();
    });

    if (options?.limit) {
      return filtered.slice(0, options.limit);
    }

    return filtered;
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }
}
