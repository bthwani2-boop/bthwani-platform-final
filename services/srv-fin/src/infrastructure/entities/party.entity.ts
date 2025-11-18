import { Entity, PrimaryKey, Property, Index, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { PartyType } from '../../domain';

@Entity({ tableName: 'fin_parties' })
@Index({ properties: ['type', 'external_ref'] })
@Index({ properties: ['name'] })
export class PartyEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Enum(() => PartyType)
  type!: PartyType;

  @Property({ type: 'varchar', length: 255 })
  name!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  name_ar?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  external_ref?: string;

  @Property({ type: 'uuid', nullable: true })
  default_ledger_account_id?: string;

  @Property({ type: 'jsonb', nullable: true })
  contact_info?: {
    email?: string;
    phone?: string;
    address?: string;
  };

  @Property({ type: 'jsonb', nullable: true })
  bank_details?: {
    bank_name?: string;
    account_number?: string;
    iban?: string;
    swift?: string;
  };

  @Property({ type: 'boolean', default: true })
  is_active: boolean = true;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

