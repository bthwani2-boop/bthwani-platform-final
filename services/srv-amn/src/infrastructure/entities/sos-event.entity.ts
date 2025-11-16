import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum SosStatus {
  ACTIVE = 'active',
  RESOLVED = 'resolved',
}

/**
 * AMN SOS Event Entity
 */
@Entity({ tableName: 'amn_sos_events' })
export class SosEventEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  trip_id!: string;

  @Property({ type: 'varchar', length: 255 })
  triggered_by!: string;

  @Property({ type: 'varchar', length: 50, default: SosStatus.ACTIVE })
  status: SosStatus = SosStatus.ACTIVE;

  @Property({ type: 'jsonb', nullable: true })
  location?: { lat: number; lng: number };

  @Property({ type: 'varchar', length: 255, nullable: true })
  idempotency_key?: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

