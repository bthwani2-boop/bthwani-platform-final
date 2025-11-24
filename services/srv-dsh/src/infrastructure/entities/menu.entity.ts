import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * Menu Entity
 *
 * Represents menus for organizing products in DSH stores.
 */
@Entity({ tableName: 'dsh.menus' })
export class MenuEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'uuid' })
  store_id!: string;

  @Property({ type: 'varchar', length: 255 })
  menu_name!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  menu_name_ar?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  menu_name_en?: string;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'boolean' })
  is_active: boolean = true;

  @Property({ type: 'integer' })
  display_order: number = 0;

  // Availability
  @Property({ type: 'time', nullable: true })
  available_from?: string;

  @Property({ type: 'time', nullable: true })
  available_until?: string;

  @Property({ type: 'integer', array: true, nullable: true })
  available_days?: number[]; // Array of day numbers (0=Sunday, 1=Monday, etc.)

  @Property({ type: 'timestamptz' })
  created_at: Date = new Date();

  @Property({ type: 'timestamptz' })
  updated_at: Date = new Date();
}
