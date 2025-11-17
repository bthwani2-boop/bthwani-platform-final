import { Entity, PrimaryKey, Property, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

@Entity({ tableName: 'snd_providers' })
@Index({ properties: ['is_active', 'created_at'] })
@Index({ properties: ['user_id'] })
export class SndProviderEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  user_id!: string; // Reference to user in Identity service

  @Property({ type: 'varchar', length: 255 })
  name!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  email?: string;

  @Property({ type: 'varchar', length: 50, nullable: true })
  phone?: string;

  @Property({ type: 'jsonb', nullable: true })
  category_ids?: string[]; // Categories this provider supports

  @Property({ type: 'boolean', default: true })
  is_active: boolean = true;

  @Property({ type: 'boolean', default: false })
  is_verified: boolean = false;

  @Property({ type: 'jsonb', nullable: true })
  contact_info?: {
    address?: string;
    city?: string;
    region?: string;
    location?: { lat: number; lon: number };
  };

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

