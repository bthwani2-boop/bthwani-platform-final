import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * Feature Flag Entity
 * Manages feature toggles with rollout capabilities
 */
@Entity({ tableName: 'control_plane_feature_flags' })
export class FeatureFlagEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255, unique: true })
  flag_key!: string;

  @Property({ type: 'varchar', length: 255 })
  name!: string;

  @Property({ type: 'text' })
  description!: string;

  @Property({ type: 'varchar', length: 50 })
  service_ref!: string;

  @Property({ type: 'boolean', default: false })
  enabled: boolean = false;

  @Property({ type: 'int', default: 0 })
  rollout_percentage: number = 0;

  @Property({ type: 'jsonb', nullable: true })
  target_users?: string[];

  @Property({ type: 'jsonb', nullable: true })
  target_environments?: string[];

  @Property({ type: 'jsonb', nullable: true })
  conditions?: Record<string, any>;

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
