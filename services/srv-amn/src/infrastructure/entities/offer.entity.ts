import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum OfferStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  COUNTERED = 'countered',
}

/**
 * AMN Offer Entity
 */
@Entity({ tableName: 'amn_offers' })
export class AmnOfferEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  trip_id!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  captain_id?: string; // Nullable for passenger counter offers

  @Property({ type: 'varchar', length: 50, default: OfferStatus.PENDING })
  status: OfferStatus = OfferStatus.PENDING;

  @Property({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  negotiated_fare_yer?: number; // Negotiated fare if negotiation occurred

  @Property({ type: 'varchar', length: 255, nullable: true })
  idempotency_key?: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}
