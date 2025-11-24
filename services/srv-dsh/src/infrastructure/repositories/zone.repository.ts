import { EntityRepository } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { ZoneEntity } from '../entities/zone.entity';

/**
 * Zone Repository
 *
 * Handles database operations for delivery zone entities.
 */
@Injectable()
export class ZoneRepository extends EntityRepository<ZoneEntity> {

  /**
   * Find active zones
   */
  async findActiveZones(): Promise<ZoneEntity[]> {
    return this.find({ is_active: true }, { orderBy: { zone_name: 'ASC' } });
  }

  /**
   * Find zones containing a point (for delivery area lookup)
   */
  async findZonesContainingPoint(lat: number, lon: number): Promise<ZoneEntity[]> {
    // This would require PostGIS for proper geospatial queries
    // For now, return active zones - in production, implement proper geospatial queries
    return this.find({ is_active: true });
  }

  /**
   * Find zones assigned to a partner
   */
  async findZonesByPartner(partnerId: string): Promise<ZoneEntity[]> {
    return this.find({
      is_active: true,
      assigned_partners: { $contains: [partnerId] }
    });
  }

  /**
   * Calculate delivery fee for a zone
   */
  async calculateDeliveryFee(zoneId: string, distanceKm: number): Promise<number> {
    const zone = await this.findOne({ id: zoneId, is_active: true });
    if (!zone) {
      throw new Error(`Zone ${zoneId} not found`);
    }

    return Number(zone.base_delivery_fee) + (Number(zone.fee_per_km) * distanceKm);
  }

  /**
   * Get zone statistics
   */
  async getZoneStats(): Promise<Array<{
    zoneId: string;
    zoneName: string;
    partnerCount: number;
    isActive: boolean;
  }>> {
    const zones = await this.findAll();

    return zones.map(zone => ({
      zoneId: zone.id,
      zoneName: zone.zone_name,
      partnerCount: zone.assigned_partners?.length || 0,
      isActive: zone.is_active
    }));
  }
}
