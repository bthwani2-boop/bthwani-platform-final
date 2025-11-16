import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum TripStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  ARRIVED = 'ARRIVED',
  STARTED = 'STARTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  SOS = 'SOS',
}

/**
 * AMN Trip Entity
 */
@Entity({ tableName: 'amn_trips' })
export class TripEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  passenger_id!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  captain_id?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  quote_id?: string;

  @Property({ type: 'jsonb', nullable: true })
  pickup_location?: { lat: number; lng: number };

  @Property({ type: 'jsonb', nullable: true })
  dropoff_location?: { lat: number; lng: number };

  @Property({ type: 'varchar', length: 50, default: TripStatus.PENDING })
  status: TripStatus = TripStatus.PENDING;

  @Property({ type: 'bigint', nullable: true })
  fare_yer?: number;

  @Property({ type: 'varchar', length: 255, nullable: true })
  idempotency_key?: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

