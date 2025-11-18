import { Entity, PrimaryKey, Property, Index, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { AssetEntity } from './asset.entity';

@Entity({ tableName: 'assets_depreciation_entries' })
@Index({ properties: ['asset_id', 'period'], unique: true })
@Index({ properties: ['period'] })
export class DepreciationEntryEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => AssetEntity)
  asset!: AssetEntity;

  @Property({ type: 'uuid' })
  asset_id!: string;

  @Property({ type: 'varchar', length: 7 })
  period!: string;

  @Property({ type: 'bigint' })
  amount!: number;

  @Property({ type: 'uuid', nullable: true })
  journal_entry_id?: string;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();
}

