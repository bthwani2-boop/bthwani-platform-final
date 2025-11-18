import { Entity, PrimaryKey, Property, Index, Enum, OneToMany } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { JournalEntryStatus, JournalEntrySource } from '../../domain';
import { JournalLineEntity } from './journal-line.entity';

@Entity({ tableName: 'fin_journal_entries' })
@Index({ properties: ['entry_no'], unique: true })
@Index({ properties: ['date', 'status'] })
@Index({ properties: ['source', 'source_ref'] })
@Index({ properties: ['created_by'] })
export class JournalEntryEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 50, unique: true })
  entry_no!: string;

  @Property({ type: 'date' })
  date!: Date;

  @Enum(() => JournalEntrySource)
  source!: JournalEntrySource;

  @Property({ type: 'varchar', length: 255, nullable: true })
  source_ref?: string;

  @Enum(() => JournalEntryStatus)
  status: JournalEntryStatus = JournalEntryStatus.DRAFT;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'uuid' })
  created_by!: string;

  @Property({ type: 'uuid', nullable: true })
  approved_by?: string;

  @Property({ type: 'timestamp', nullable: true })
  approved_at?: Date;

  @OneToMany(() => JournalLineEntity, (line) => line.journal_entry)
  lines?: JournalLineEntity[];

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

