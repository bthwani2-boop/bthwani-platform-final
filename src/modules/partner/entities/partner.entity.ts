import { Entity, PrimaryKey, Property, Enum, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum PartnerStatus {
  DRAFT = 'draft',
  IN_REVIEW = 'in_review',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  ARCHIVED = 'archived',
}

/**
 * Partner Entity
 *
 * Represents a partner (merchant/vendor) in the platform.
 * This entity stores partner information and is used across DSH, ARB, and WLT services.
 */
@Entity({ tableName: 'partners' })
@Index({ properties: ['phone'] })
@Index({ properties: ['status', 'created_at'] })
@Index({ properties: ['identity_user_id'] })
export class PartnerEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255, unique: true })
  identity_user_id!: string; // Reference to Identity service user ID

  @Property({ type: 'varchar', length: 255 })
  phone!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  name?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  legal_name?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  trade_name?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  store_name?: string;

  @Enum(() => PartnerStatus)
  status: PartnerStatus = PartnerStatus.DRAFT;

  @Property({ type: 'jsonb', nullable: true })
  services?: string[]; // ['DSH', 'ARB']

  @Property({ type: 'jsonb', nullable: true })
  roles?: string[]; // ['owner', 'manager', 'cashier', 'marketer']

  @Property({ type: 'jsonb', nullable: true })
  segments?: string[]; // Business segments

  @Property({ type: 'jsonb', nullable: true })
  primary_contact?: {
    name?: string;
    phone?: string;
    email?: string;
    role?: string;
  };

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

