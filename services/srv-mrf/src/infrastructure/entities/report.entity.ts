import { Entity, PrimaryKey, Property, Enum, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum ReportType {
  LOST = 'lost',
  FOUND = 'found',
}

export enum ReportStatus {
  PENDING = 'pending',
  MATCHED = 'matched',
  CLAIMED = 'claimed',
  RECOVERED = 'recovered',
  CLOSED = 'closed',
  EXPIRED = 'expired',
}

@Entity({ tableName: 'mrf_reports' })
@Index({ properties: ['user_id', 'type', 'status', 'created_at'] })
@Index({ properties: ['type', 'status', 'created_at'] })
@Index({ properties: ['idempotency_key'] })
export class ReportEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  user_id!: string;

  @Enum(() => ReportType)
  type!: ReportType;

  @Enum(() => ReportStatus)
  status: ReportStatus = ReportStatus.PENDING;

  @Property({ type: 'varchar', length: 500 })
  item_description!: string;

  @Property({ type: 'text', nullable: true })
  detailed_description?: string;

  @Property({ type: 'jsonb', nullable: true })
  item_images?: string[];

  @Property({ type: 'jsonb', nullable: true })
  location?: {
    lat: number;
    lng: number;
    address?: string;
    city?: string;
    district?: string;
  };

  @Property({ type: 'timestamp', nullable: true })
  lost_or_found_date?: Date;

  @Property({ type: 'varchar', length: 255, nullable: true })
  contact_phone?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  idempotency_key?: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();

  @Property({ type: 'timestamp', nullable: true })
  matched_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  claimed_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  recovered_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  expired_at?: Date;
}

