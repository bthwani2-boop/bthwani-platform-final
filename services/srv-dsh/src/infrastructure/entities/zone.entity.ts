import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * Zone Entity
 *
 * Represents delivery zones for DSH service.
 */
@Entity({ tableName: 'dsh.zones' })
export class ZoneEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  zone_name!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  zone_name_ar?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  zone_name_en?: string;

  // Geographic boundaries
  @Property({ type: 'jsonb', nullable: true })
  boundaries?: any; // GeoJSON polygon

  @Property({ type: 'jsonb', nullable: true })
  center_coordinates?: { lat: number; lon: number };

  // Service settings
  @Property({ type: 'boolean' })
  is_active: boolean = true;

  @Property({ type: 'bigint' })
  base_delivery_fee: number = 0;

  @Property({ type: 'bigint' })
  fee_per_km: number = 0;

  // Partner assignments
  @Property({ type: 'uuid', array: true, nullable: true })
  assigned_partners?: string[]; // Array of partner IDs

  // Metadata
  @Property({ type: 'varchar', length: 7, nullable: true })
  color_code?: string; // Hex color for UI

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'timestamptz' })
  created_at: Date = new Date();

  @Property({ type: 'timestamptz' })
  updated_at: Date = new Date();
}
