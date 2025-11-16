import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * AMN Quote Entity
 */
@Entity({ tableName: 'amn_quotes' })
export class QuoteEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  passenger_id!: string;

  @Property({ type: 'jsonb' })
  pickup_location!: { lat: number; lng: number };

  @Property({ type: 'jsonb' })
  dropoff_location!: { lat: number; lng: number };

  @Property({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  estimated_distance_km?: number;

  @Property({ type: 'bigint' })
  estimated_fare_yer!: number;

  @Property({ type: 'timestamp', nullable: true })
  expires_at?: Date;

  @Property({ type: 'varchar', length: 255, nullable: true })
  idempotency_key?: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();
}

