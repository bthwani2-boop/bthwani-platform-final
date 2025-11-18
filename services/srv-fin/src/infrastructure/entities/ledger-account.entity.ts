import { Entity, PrimaryKey, Property, Index, Enum, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { LedgerAccountType } from '../../domain';

@Entity({ tableName: 'fin_ledger_accounts' })
@Index({ properties: ['code'] })
@Index({ properties: ['parent_id'] })
@Index({ properties: ['type', 'is_postable'] })
export class LedgerAccountEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 20, unique: true })
  code!: string;

  @Property({ type: 'varchar', length: 255 })
  name_ar!: string;

  @Property({ type: 'varchar', length: 255 })
  name_en!: string;

  @Enum(() => LedgerAccountType)
  type!: LedgerAccountType;

  @ManyToOne(() => LedgerAccountEntity, { nullable: true })
  parent?: LedgerAccountEntity;

  @Property({ type: 'uuid', nullable: true })
  parent_id?: string;

  @Property({ type: 'boolean', default: true })
  is_postable: boolean = true;

  @Property({ type: 'jsonb', nullable: true })
  dimension_tags?: Record<string, string>;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'boolean', default: true })
  is_active: boolean = true;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

