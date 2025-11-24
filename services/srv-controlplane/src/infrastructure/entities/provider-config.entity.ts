import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * Provider Configuration Entity
 * Manages external service provider configurations
 */
@Entity({ tableName: 'control_plane_providers' })
export class ProviderConfigEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 100, unique: true })
  provider_key!: string;

  @Property({ type: 'varchar', length: 255 })
  provider_name!: string;

  @Property({ type: 'varchar', length: 50 })
  provider_type!: string; // payment, sms, maps, cdn, monitoring

  @Property({ type: 'jsonb' })
  config!: Record<string, any>;

  @Property({ type: 'boolean', default: true })
  enabled: boolean = true;

  @Property({ type: 'varchar', length: 500, nullable: true })
  health_check_url?: string;

  @Property({ type: 'varchar', length: 100, nullable: true })
  fallback_provider?: string;

  @Property({ type: 'int', nullable: true })
  rate_limit?: number;

  @Property({ type: 'varchar', length: 255 })
  created_by!: string;

  @Property({ type: 'varchar', length: 255 })
  updated_by!: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}
