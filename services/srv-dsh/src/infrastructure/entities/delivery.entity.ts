import { Entity, PrimaryKey, Property, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum DeliveryStatus {
  ASSIGNED = 'assigned',
  PICKED_UP = 'picked_up',
  IN_TRANSIT = 'in_transit',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

/**
 * Delivery Entity
 *
 * Represents delivery execution and GPS tracking for orders.
 * Separate from orders for tracking purposes.
 */
@Entity({ tableName: 'dsh.deliveries' })
export class DeliveryEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'uuid' })
  order_id!: string;

  @Property({ type: 'uuid', nullable: true })
  captain_id?: string;

  // Delivery details
  @Property({ type: 'jsonb' })
  pickup_address!: {
    city?: string;
    district?: string;
    street?: string;
    building?: string;
    unit?: string;
    notes?: string;
    location?: { lat: number; lon: number };
  };

  @Property({ type: 'jsonb' })
  delivery_address!: {
    city?: string;
    district?: string;
    street?: string;
    building?: string;
    unit?: string;
    notes?: string;
    location?: { lat: number; lon: number };
  };

  @Property({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  estimated_distance_km?: number;

  @Property({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  actual_distance_km?: number;

  // Status tracking
  @Enum(() => DeliveryStatus)
  status: DeliveryStatus = DeliveryStatus.ASSIGNED;

  @Property({ type: 'timestamptz', nullable: true })
  pickup_time?: Date;

  @Property({ type: 'timestamptz', nullable: true })
  delivery_time?: Date;

  // GPS tracking
  @Property({ type: 'jsonb', nullable: true })
  current_location?: { lat: number; lon: number };

  @Property({ type: 'jsonb', nullable: true })
  route_coordinates?: Array<{ lat: number; lon: number }>;

  // Performance metrics
  @Property({ type: 'integer', nullable: true })
  estimated_duration_minutes?: number;

  @Property({ type: 'integer', nullable: true })
  actual_duration_minutes?: number;

  // Timestamps
  @Property({ type: 'timestamptz' })
  created_at: Date = new Date();

  @Property({ type: 'timestamptz' })
  updated_at: Date = new Date();

  // Ensure one delivery per order
  @Property({ type: 'uuid', unique: true })
  orderId!: string; // This will be used for the unique constraint
}
