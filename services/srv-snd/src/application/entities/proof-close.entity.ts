import { Entity, PrimaryKey, Property, Enum } from '@mikro-orm/core';

export enum SndProofCloseType {
  CASH = 'cash',
  BANK_TRANSFER = 'bank_transfer',
  WALLET = 'wallet',
  CARD = 'card',
}

/**
 * SND Proof Close Entity
 */
@Entity({ tableName: 'snd_proof_closes' })
export class SndProofCloseEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string;

  @Property({ type: 'uuid' })
  request_id: string;

  @Property({ type: 'uuid' })
  captain_id: string;

  @Enum({ items: () => SndProofCloseType })
  close_type: SndProofCloseType;

  @Property({ type: 'decimal', precision: 10, scale: 2 })
  amount_yer: number;

  @Property({ type: 'text', nullable: true })
  notes?: string | null;

  @Property({ type: 'json', nullable: true })
  attachments?: any[] | null;

  @Property({ default: false })
  verified: boolean = false;

  @Property({ type: 'uuid', nullable: true })
  verified_by?: string | null;

  @Property({ nullable: true })
  verified_at?: Date | null;

  // Audit timestamps
  @Property()
  created_at: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updated_at: Date = new Date();

  constructor(
    request_id: string,
    captain_id: string,
    close_type: SndProofCloseType,
    amount_yer: number,
  ) {
    this.request_id = request_id;
    this.captain_id = captain_id;
    this.close_type = close_type;
    this.amount_yer = amount_yer;
  }
}
