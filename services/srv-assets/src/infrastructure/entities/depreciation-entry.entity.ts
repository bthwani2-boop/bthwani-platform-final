import { Entity, PrimaryKey, Property, Index, ManyToOne, Unique } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { Exclude } from 'class-transformer';
import { AssetEntity } from './asset.entity';

@Entity({ tableName: 'assets_depreciation_entries' })
@Unique({ properties: ['asset_id', 'period'] })
@Index({ properties: ['period'] })
export class DepreciationEntryEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => AssetEntity)
  @Exclude()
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
  @Exclude()
  created_at: Date = new Date();
}
