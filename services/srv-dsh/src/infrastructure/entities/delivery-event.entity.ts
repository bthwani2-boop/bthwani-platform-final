import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * Delivery Event Entity
 *
 * Represents real-time tracking events for deliveries.
 */
@Entity({ tableName: 'dsh.delivery_events' })
export class DeliveryEventEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'uuid' })
  delivery_id!: string;

  @Property({ type: 'varchar', length: 100 })
  event_type!: string; // 'pickup_started', 'picked_up', 'delivery_started', 'delivered', etc.

  // Event details
  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'jsonb', nullable: true })
  location?: { lat: number; lon: number };

  @Property({ type: 'jsonb', nullable: true })
  metadata?: any;

  // System info
  @Property({ type: 'uuid', nullable: true })
  recorded_by?: string; // Who recorded this event

  @Property({ type: 'boolean' })
  is_system_generated: boolean = true;

  // Timestamps
  @Property({ type: 'timestamptz' })
  event_time: Date = new Date();

  @Property({ type: 'timestamptz' })
  created_at: Date = new Date();
}
