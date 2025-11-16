import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum PricingScope {
  GLOBAL = 'global',
  ZONE = 'zone',
}

/**
 * AMN Pricing Profile Entity
 */
@Entity({ tableName: 'amn_pricing_profiles' })
export class PricingProfileEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 50, default: PricingScope.GLOBAL })
  scope: PricingScope = PricingScope.GLOBAL;

  @Property({ type: 'varchar', length: 255, nullable: true })
  zone_id?: string;

  @Property({ type: 'bigint' })
  base_fare_yer!: number;

  @Property({ type: 'bigint' })
  per_km_rate_yer!: number;

  @Property({ type: 'bigint' })
  min_fare_yer!: number;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

