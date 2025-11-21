import { Entity, PrimaryKey, Property, Index, Enum, Unique } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { Exclude } from 'class-transformer';
import { AssetStatus, AssetCategory } from '../../domain';

@Entity({ tableName: 'assets_assets' })
@Unique({ properties: ['asset_code'] })
@Index({ properties: ['category', 'status'] })
export class AssetEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 50, unique: true })
  asset_code!: string;

  @Property({ type: 'varchar', length: 255 })
  name!: string;

  @Enum(() => AssetCategory)
  category!: AssetCategory;

  @Property({ type: 'date' })
  purchase_date!: Date;

  @Property({ type: 'bigint' })
  purchase_cost!: number;

  @Property({ type: 'integer' })
  useful_life_months!: number;

  @Property({ type: 'bigint', default: 0 })
  residual_value: number = 0;

  @Enum(() => AssetStatus)
  @Exclude()
  status: AssetStatus = AssetStatus.ACTIVE;

  @Property({ type: 'uuid', nullable: true })
  ledger_account_cost_id?: string;

  @Property({ type: 'uuid', nullable: true })
  ledger_account_depr_id?: string;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'jsonb', nullable: true })
  @Exclude()
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}
