import { Entity, PrimaryKey, Property, Index, Enum, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { JournalEntryEntity } from './journal-entry.entity';
import { LedgerAccountEntity } from './ledger-account.entity';

@Entity({ tableName: 'fin_journal_lines' })
@Index({ properties: ['journal_entry_id', 'line_number'] })
@Index({ properties: ['ledger_account_id'] })
export class JournalLineEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => JournalEntryEntity)
  journal_entry!: JournalEntryEntity;

  @Property({ type: 'uuid' })
  journal_entry_id!: string;

  @Property({ type: 'integer' })
  line_number!: number;

  @ManyToOne(() => LedgerAccountEntity)
  ledger_account!: LedgerAccountEntity;

  @Property({ type: 'uuid' })
  ledger_account_id!: string;

  @Property({ type: 'bigint', default: 0 })
  debit: number = 0;

  @Property({ type: 'bigint', default: 0 })
  credit: number = 0;

  @Property({ type: 'varchar', length: 3, default: 'YER' })
  currency: string = 'YER';

  @Property({ type: 'jsonb', nullable: true })
  dimension_tags?: Record<string, string>;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();
}

