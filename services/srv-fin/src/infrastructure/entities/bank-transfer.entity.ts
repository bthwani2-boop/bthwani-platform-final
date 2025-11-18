import { Entity, PrimaryKey, Property, Index, Enum, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { BankTransferStatus } from '../../domain';
import { PartyEntity } from './party.entity';

@Entity({ tableName: 'fin_bank_transfers' })
@Index({ properties: ['settlement_batch_id'] })
@Index({ properties: ['party_id'] })
@Index({ properties: ['status', 'value_date'] })
export class BankTransferEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'uuid', nullable: true })
  settlement_batch_id?: string;

  @ManyToOne(() => PartyEntity, { nullable: true })
  party?: PartyEntity;

  @Property({ type: 'uuid', nullable: true })
  party_id?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  bank_account_ref?: string;

  @Property({ type: 'bigint' })
  amount!: number;

  @Property({ type: 'varchar', length: 3, default: 'YER' })
  currency: string = 'YER';

  @Enum(() => BankTransferStatus)
  status: BankTransferStatus = BankTransferStatus.PENDING;

  @Property({ type: 'date', nullable: true })
  value_date?: Date;

  @Property({ type: 'varchar', length: 255, nullable: true })
  evidence_file?: string;

  @Property({ type: 'text', nullable: true })
  notes?: string;

  @Property({ type: 'uuid' })
  created_by!: string;

  @Property({ type: 'uuid', nullable: true })
  approved_by_first?: string;

  @Property({ type: 'uuid', nullable: true })
  approved_by_second?: string;

  @Property({ type: 'timestamp', nullable: true })
  approved_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  processed_at?: Date;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

