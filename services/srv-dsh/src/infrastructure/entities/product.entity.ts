import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

/**
 * Product Entity
 *
 * Represents products in DSH stores with customization options.
 */
@Entity({ tableName: 'dsh.products' })
export class ProductEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'uuid' })
  store_id!: string;

  @Property({ type: 'varchar', length: 255 })
  product_name!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  product_name_ar?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  product_name_en?: string;

  // Product details
  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'text', nullable: true })
  description_ar?: string;

  @Property({ type: 'text', nullable: true })
  description_en?: string;

  // Pricing
  @Property({ type: 'bigint' })
  base_price!: number; // Price in smallest currency unit

  @Property({ type: 'bigint', nullable: true })
  discounted_price?: number;

  @Property({ type: 'varchar', length: 3 })
  currency: string = 'YER';

  // Categorization
  @Property({ type: 'uuid', nullable: true })
  category_id?: string;

  @Property({ type: 'uuid', nullable: true })
  subcategory_id?: string;

  @Property({ type: 'text', array: true, nullable: true })
  tags?: string[];

  // Inventory
  @Property({ type: 'boolean' })
  is_available: boolean = true;

  @Property({ type: 'integer' })
  stock_quantity: number = -1; // -1 means unlimited

  @Property({ type: 'integer' })
  max_order_quantity: number = 10;

  // Media
  @Property({ type: 'text', array: true, nullable: true })
  images?: string[];

  @Property({ type: 'varchar', length: 500, nullable: true })
  video_url?: string;

  // Customization options
  @Property({ type: 'jsonb', nullable: true })
  customization_options?: any;

  // Timestamps
  @Property({ type: 'timestamptz' })
  created_at: Date = new Date();

  @Property({ type: 'timestamptz' })
  updated_at: Date = new Date();
}
