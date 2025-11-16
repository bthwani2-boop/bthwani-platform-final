import { Entity, PrimaryKey, Property, Enum, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum MatchStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  EXPIRED = 'expired',
}

@Entity({ tableName: 'mrf_matches' })
@Index({ properties: ['lost_report_id', 'found_report_id'] })
@Index({ properties: ['lost_report_id', 'status'] })
@Index({ properties: ['found_report_id', 'status'] })
export class MatchEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'uuid' })
  lost_report_id!: string;

  @Property({ type: 'uuid' })
  found_report_id!: string;

  @Enum(() => MatchStatus)
  status: MatchStatus = MatchStatus.PENDING;

  @Property({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  similarity_score?: number;

  @Property({ type: 'integer', nullable: true })
  distance_km?: number;

  @Property({ type: 'timestamp', nullable: true })
  notified_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  accepted_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  declined_at?: Date;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

