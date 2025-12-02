import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum RewardTransactionType {
  EARNED = 'earned',
  REDEEMED = 'redeemed',
  EXPIRED = 'expired',
  BONUS = 'bonus',
  ADJUSTMENT = 'adjustment',
  TRANSFER = 'transfer'
}

export enum RewardTransactionSource {
  ORDER_COMPLETION = 'order_completion',
  SUBSCRIPTION_UPGRADE = 'subscription_upgrade',
  FAMILY_CREATION = 'family_creation',
  PROMOTION = 'promotion',
  REFERRAL = 'referral',
  MANUAL_ADJUSTMENT = 'manual_adjustment',
  EXPIRY = 'expiry'
}

@Entity('user_rewards')
@Check(`"transaction_type" IN ('earned', 'redeemed', 'expired', 'bonus', 'adjustment', 'transfer')`)
@Check(`"source" IN ('order_completion', 'subscription_upgrade', 'family_creation', 'promotion', 'referral', 'manual_adjustment', 'expiry')`)
export class UserReward {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column('uuid', { name: 'user_id' })
  @Index()
  @ApiProperty()
  userId: string;

  @Column('uuid', { name: 'family_id', nullable: true })
  @Index()
  @ApiProperty({ nullable: true })
  familyId?: string;

  @Column('uuid', { name: 'order_id', nullable: true })
  @Index()
  @ApiProperty({ nullable: true })
  orderId?: string;

  @Column('uuid', { name: 'related_entity_id', nullable: true })
  @ApiProperty({ nullable: true })
  relatedEntityId?: string;

  @Column({
    type: 'enum',
    enum: RewardTransactionType
  })
  @ApiProperty({ enum: RewardTransactionType })
  transactionType: RewardTransactionType;

  @Column({
    type: 'enum',
    enum: RewardTransactionSource
  })
  @ApiProperty({ enum: RewardTransactionSource })
  source: RewardTransactionSource;

  @Column('integer')
  @ApiProperty()
  points: number;

  @Column('integer', { name: 'balance_before', default: 0 })
  @ApiProperty({ default: 0 })
  balanceBefore: number;

  @Column('integer', { name: 'balance_after' })
  @ApiProperty()
  balanceAfter: number;

  @Column('varchar', { length: 500, nullable: true })
  @ApiProperty({ nullable: true })
  description?: string;

  @Column('timestamp', { name: 'expires_at', nullable: true })
  @ApiProperty({ nullable: true })
  expiresAt?: Date;

  @Column('jsonb', { name: 'metadata', nullable: true })
  @ApiProperty({ nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  // Virtual properties
  get isEarned(): boolean {
    return this.transactionType === RewardTransactionType.EARNED;
  }

  get isRedeemed(): boolean {
    return this.transactionType === RewardTransactionType.REDEEMED;
  }

  get isExpired(): boolean {
    return this.transactionType === RewardTransactionType.EXPIRED;
  }

  get isBonus(): boolean {
    return this.transactionType === RewardTransactionType.BONUS;
  }

  get isActive(): boolean {
    return !this.expiresAt || this.expiresAt > new Date();
  }

  get daysUntilExpiry(): number {
    if (!this.expiresAt) return Infinity;
    const now = new Date();
    const diffTime = this.expiresAt.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}
