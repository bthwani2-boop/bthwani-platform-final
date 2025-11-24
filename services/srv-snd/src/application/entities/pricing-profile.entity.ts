import { Entity, PrimaryKey, Property, Enum } from '@mikro-orm/core';

export enum SndPricingScope {
  GLOBAL = 'global',
  REGION = 'region',
  CITY = 'city',
  PROVIDER = 'provider',
}

/**
 * SND Pricing Profile Entity
 */
@Entity({ tableName: 'snd_pricing_profiles' })
export class SndPricingProfileEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string;

  @Property({ length: 100 })
  name: string;

  @Enum({ items: () => SndPricingScope })
  scope: SndPricingScope;

  @Property({ length: 100, nullable: true })
  region?: string | null;

  @Property({ length: 100, nullable: true })
  city?: string | null;

  @Property({ type: 'uuid', nullable: true })
  provider_id?: string | null;

  @Property({ type: 'decimal', precision: 5, scale: 2 })
  base_rate_per_kg: number;

  @Property({ type: 'decimal', precision: 5, scale: 2 })
  urgent_multiplier: number = 1.0;

  @Property({ type: 'decimal', precision: 5, scale: 2 })
  night_multiplier: number = 1.0;

  @Property({ type: 'decimal', precision: 5, scale: 2 })
  weekend_multiplier: number = 1.0;

  @Property({ type: 'json', nullable: true })
  rules?: any;

  @Property({ default: true })
  is_active: boolean = true;

  // Audit timestamps
  @Property()
  created_at: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updated_at: Date = new Date();

  constructor(
    name: string,
    scope: SndPricingScope,
    base_rate_per_kg: number,
  ) {
    this.name = name;
    this.scope = scope;
    this.base_rate_per_kg = base_rate_per_kg;
  }
}
