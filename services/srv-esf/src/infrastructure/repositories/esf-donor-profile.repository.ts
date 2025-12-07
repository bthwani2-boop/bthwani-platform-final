import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { EsfDonorProfileEntity } from '../entities/esf-donor-profile.entity';
import { BloodType, RhFactor } from '../entities/esf-request.entity';
import { canDonateTo } from '../../domain/esf.types';

@Injectable()
export class EsfDonorProfileRepository {
  private readonly logger = new Logger(EsfDonorProfileRepository.name);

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
      return canDonateTo(donor.abo_type, donor.rh_factor, requesterAboType, requesterRhFactor);
    });

    if (options?.limit) {
      return filtered.slice(0, options.limit);
    }

    return filtered;
  }

  /**
   * Find Available Donors In Radius (PostGIS Optimized)
   *
   * Uses PostGIS ST_DWithin for efficient spatial queries with GIST index.
   * Falls back to Haversine if PostGIS is not available.
   */
  async findAvailableDonorsInRadius(
    requesterAboType: BloodType,
    requesterRhFactor: RhFactor,
    centerLat: number,
    centerLon: number,
    radiusKm: number,
    options?: { excludeUserIds?: string[]; limit?: number },
  ): Promise<EsfDonorProfileEntity[]> {
    try {
      // Use PostGIS ST_DWithin for efficient spatial query
      const centerPoint = `ST_SetSRID(ST_MakePoint(${centerLon}, ${centerLat}), 4326)`;
      const radiusMeters = radiusKm * 1000;

      // Build query with PostGIS
      let query = `
        SELECT d.*
        FROM esf_donor_profiles d
        WHERE d.is_available = true
          AND d.location_geom IS NOT NULL
          AND ST_DWithin(
            d.location_geom::geography,
            ${centerPoint}::geography,
            ${radiusMeters}
          )
      `;

      // Add blood type filter (if needed, can be done in SQL or memory)
      const params: unknown[] = [];
      let paramIndex = 1;

      if (options?.excludeUserIds && options.excludeUserIds.length > 0) {
        query += ` AND d.user_id NOT IN (${options.excludeUserIds.map(() => `$${paramIndex++}`).join(', ')})`;
        params.push(...options.excludeUserIds);
      }

      // Order by distance (closest first), then by last donation date
      query += `
        ORDER BY 
          ST_Distance(d.location_geom::geography, ${centerPoint}::geography),
          d.last_donation_at ASC NULLS LAST
      `;

      if (options?.limit) {
        query += ` LIMIT $${paramIndex}`;
        params.push(options.limit);
      }

      const rawResults = await this.em.getConnection().execute(query, params);

      // Convert raw results to entities
      const donors = rawResults.map((row: any) => {
        const donor = this.em.create(EsfDonorProfileEntity, {
          id: row.id,
          user_id: row.user_id,
          abo_type: row.abo_type,
          rh_factor: row.rh_factor,
          is_available: row.is_available,
          city: row.city,
          district: row.district,
          location: row.location,
          last_donation_at: row.last_donation_at,
          cooldown_until: row.cooldown_until,
          metadata: row.metadata,
          created_at: row.created_at,
          updated_at: row.updated_at,
        });
        return donor;
      });

      // Filter by cooldown and ABO/Rh compatibility (in memory for now)
      const now = new Date();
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

      return filtered;
    } catch (error) {
      // Fallback to Haversine if PostGIS query fails
      this.logger.warn('PostGIS query failed, falling back to Haversine', { error });
      return this.findAvailableDonorsInRadiusHaversine(
        requesterAboType,
        requesterRhFactor,
        centerLat,
        centerLon,
        radiusKm,
        options,
      );
    }
  }

  /**
   * Fallback: Find Available Donors In Radius (Haversine)
   *
   * Uses Haversine formula for distance calculation in memory.
   * This is the original implementation kept as fallback.
   */
  private async findAvailableDonorsInRadiusHaversine(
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
      if (!canDonateTo(donor.abo_type, donor.rh_factor, requesterAboType, requesterRhFactor)) {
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
