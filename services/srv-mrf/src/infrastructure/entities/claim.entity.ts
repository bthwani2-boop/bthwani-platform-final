import { Entity, PrimaryKey, Property, Enum, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum ClaimStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity({ tableName: 'mrf_claims' })
@Index({ properties: ['match_id', 'status'] })
@Index({ properties: ['claimant_id', 'status'] })
export class ClaimEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'uuid' })
  match_id!: string;

  @Property({ type: 'varchar', length: 255 })
  claimant_id!: string;

  @Enum(() => ClaimStatus)
  status: ClaimStatus = ClaimStatus.PENDING;

  @Property({ type: 'text', nullable: true })
  verification_proof?: string;

  @Property({ type: 'jsonb', nullable: true })
  verification_images?: string[];

  @Property({ type: 'varchar', length: 255, nullable: true })
  verified_by?: string;

  @Property({ type: 'timestamp', nullable: true })
  verified_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  approved_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  completed_at?: Date;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

