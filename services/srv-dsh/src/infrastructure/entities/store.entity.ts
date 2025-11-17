import { Entity, PrimaryKey, Property, Enum, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum StoreStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

/**
 * Store Entity
 *
 * Represents a partner store in the DSH service.
 * Each partner can have multiple stores/branches.
 */
@Entity({ tableName: 'dsh_stores' })
@Index({ properties: ['partner_id', 'status'] })
@Index({ properties: ['partner_id', 'is_open'] })
@Index({ properties: ['status', 'created_at'] })
export class StoreEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  partner_id!: string;

  @Property({ type: 'varchar', length: 255 })
  name!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  name_ar?: string;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'text', nullable: true })
  description_ar?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  city?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  district?: string;

  @Property({ type: 'jsonb', nullable: true })
  address?: {
    street?: string;
    building?: string;
    unit?: string;
    notes?: string;
    location?: { lat: number; lon: number };
  };

  @Property({ type: 'varchar', length: 20, nullable: true })
  phone?: string;

  @Enum(() => StoreStatus)
  status: StoreStatus = StoreStatus.DRAFT;

  @Property({ type: 'boolean', default: false })
  is_open: boolean = false;

  @Property({ type: 'jsonb', nullable: true })
  working_hours?: Record<string, { start: string; end: string }>;

  @Property({ type: 'jsonb', nullable: true })
  delivery_modes?: string[]; // ['delivery', 'pickup', 'dine_in']

  @Property({ type: 'jsonb', nullable: true })
  zones?: Array<{
    id: string;
    name: string;
    coverage: Array<{ lat: number; lon: number }>;
  }>;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', nullable: true })
  opened_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  closed_at?: Date;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

