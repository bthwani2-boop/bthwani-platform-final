import { Entity, PrimaryKey, Property, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * Partner Branch Entity
 *
 * Represents a branch/store location for a partner.
 * This is a simplified version that can be linked to DSH Store Entity.
 */
@Entity({ tableName: 'partner_branches' })
@Index({ properties: ['partner_id', 'created_at'] })
@Index({ properties: ['partner_id', 'is_active'] })
export class PartnerBranchEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  partner_id!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  store_id?: string; // Reference to DSH Store Entity

  @Property({ type: 'varchar', length: 255 })
  name!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  name_ar?: string;

  @Property({ type: 'text', nullable: true })
  address?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  city?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  district?: string;

  @Property({ type: 'jsonb', nullable: true })
  location?: { lat: number; lon: number };

  @Property({ type: 'varchar', length: 20, nullable: true })
  phone?: string;

  @Property({ type: 'boolean', default: true })
  is_active: boolean = true;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

