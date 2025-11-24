import { Entity, PrimaryKey, Property, Enum } from '@mikro-orm/core';

export enum SndRequestType {
  DELIVERY = 'delivery',
  PICKUP = 'pickup',
  EXPRESS = 'express',
}

export enum SndRequestStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  CLOSED = 'closed',
}

/**
 * SND Request Entity
 */
@Entity({ tableName: 'snd_requests' })
export class SndRequestEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string;

  @Property({ type: 'uuid' })
  requester_id: string;

  @Property({ type: 'uuid', nullable: true })
  assigned_provider_id?: string | null;

  @Property({ type: 'uuid', nullable: true })
  assigned_captain_id?: string | null;

  @Enum({ items: () => SndRequestType })
  type: SndRequestType;

  @Enum({ items: () => SndRequestStatus })
  status: SndRequestStatus;

  @Property({ type: 'decimal', precision: 10, scale: 2 })
  amount_yer: number;

  @Property({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  price_final_yer?: number | null;

  @Property({ length: 50, nullable: true })
  close_code?: string | null;

  @Property({ length: 255, nullable: true })
  close_recipient_name?: string | null;

  @Property({ nullable: true })
  closed_at?: Date | null;

  // Additional fields
  @Property({ type: 'text', nullable: true })
  description?: string | null;

  @Property({ type: 'json', nullable: true })
  pickup_location?: any;

  @Property({ type: 'json', nullable: true })
  delivery_location?: any;

  @Property({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  weight_kg?: number | null;

  @Property({ nullable: true })
  scheduled_at?: Date | null;

  // Audit timestamps
  @Property()
  created_at: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updated_at: Date = new Date();

  constructor(
    requester_id: string,
    type: SndRequestType,
    amount_yer: number,
  ) {
    this.requester_id = requester_id;
    this.type = type;
    this.amount_yer = amount_yer;
    this.status = SndRequestStatus.PENDING;
  }
}
