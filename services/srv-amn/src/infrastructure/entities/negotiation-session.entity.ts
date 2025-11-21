import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum NegotiationStatus {
  PENDING = 'pending', // Waiting for captain response
  ACCEPTED = 'accepted', // Captain accepted negotiated fare
  REJECTED = 'rejected', // Captain rejected
  EXPIRED = 'expired', // Round timeout exceeded
  COMPLETED = 'completed', // Negotiation completed (accepted or max rounds reached)
}

/**
 * AMN Negotiation Session Entity
 *
 * Tracks fare negotiation between passenger and captain.
 * SSOT: 2 rounds max, 90s timeout per round, 80-120% range
 */
@Entity({ tableName: 'amn_negotiation_sessions' })
export class NegotiationSessionEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  trip_id!: string;

  @Property({ type: 'varchar', length: 255 })
  offer_id!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  captain_id?: string; // Nullable for passenger offers that haven't been assigned a captain yet

  @Property({ type: 'varchar', length: 255 })
  passenger_id!: string;

  @Property({ type: 'decimal', precision: 10, scale: 2 })
  base_fare_yer!: number;

  @Property({ type: 'int', default: 0 })
  current_round: number = 0;

  @Property({ type: 'int' })
  max_rounds!: number;

  @Property({ type: 'int' })
  round_timeout_seconds!: number;

  @Property({ type: 'int' })
  min_percentage!: number; // 80

  @Property({ type: 'int' })
  max_percentage!: number; // 120

  @Property({ type: 'varchar', length: 50, default: NegotiationStatus.PENDING })
  status: NegotiationStatus = NegotiationStatus.PENDING;

  @Property({ type: 'jsonb', nullable: true })
  rounds?: Array<{
    round: number;
    proposed_fare_yer: number;
    proposed_percentage: number;
    proposed_at: Date;
    responded_at?: Date;
    response?: 'accepted' | 'rejected' | 'expired';
  }>;

  @Property({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  final_fare_yer?: number;

  @Property({ type: 'timestamp', nullable: true })
  current_round_expires_at?: Date;

  @Property({ type: 'varchar', length: 255, nullable: true })
  idempotency_key?: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}
