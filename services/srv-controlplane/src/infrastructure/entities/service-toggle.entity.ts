import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * Service Toggle Entity
 * Manages service enable/disable states
 */
@Entity({ tableName: 'control_plane_service_toggles' })
export class ServiceToggleEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 50, unique: true })
  service_code!: string;

  @Property({ type: 'varchar', length: 255 })
  service_name!: string;

  @Property({ type: 'boolean', default: true })
  enabled: boolean = true;

  @Property({ type: 'text', nullable: true })
  reason?: string;

  @Property({ type: 'boolean', default: false })
  maintenance_mode: boolean = false;

  @Property({ type: 'text', nullable: true })
  maintenance_message?: string;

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
