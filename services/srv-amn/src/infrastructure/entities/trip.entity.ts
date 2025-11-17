import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * AMN Trip Status Enum
 * 
 * State machine:
 * PENDING -> SEARCHING -> ACCEPTED -> ARRIVED -> ONBOARD -> IN_TRIP -> COMPLETED
 * PENDING -> CANCELLED
 * Any state -> SOS -> (resolved) -> previous state or COMPLETED
 * Any state -> DISPUTED (admin intervention)
 */
export enum TripStatus {
  PENDING = 'PENDING',
  SEARCHING = 'SEARCHING', // Searching for captain
  ACCEPTED = 'ACCEPTED', // Captain accepted (was ASSIGNED)
  ARRIVED = 'ARRIVED', // Captain arrived at pickup
  ONBOARD = 'ONBOARD', // Passenger onboard, trip starting
  IN_TRIP = 'IN_TRIP', // Trip in progress (was STARTED)
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  DISPUTED = 'DISPUTED', // Dispute raised, admin intervention
  SOS = 'SOS', // Emergency situation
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

  @Property({ type: 'varchar', length: 50, nullable: true })
  payment_method?: 'cash' | 'wallet';

  @Property({ type: 'jsonb', nullable: true })
  preferences?: {
    family_mode?: boolean;
    mahram_required?: boolean;
    family_members?: Array<{
      user_id: string;
      age?: number;
      gender?: 'male' | 'female';
    }>;
  };

  @Property({ type: 'varchar', length: 255, nullable: true })
  idempotency_key?: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

