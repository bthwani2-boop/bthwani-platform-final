import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum SubscriptionTier {
  BASIC = 'basic',
  PRO = 'pro',
  FAMILY = 'family'
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  TRIAL = 'trial',
  GRACE_PERIOD = 'grace_period'
}

export enum SubscriptionSource {
  MANUAL = 'manual',
  PROMO = 'promo',
  PAID = 'paid',
  FAMILY_MEMBER = 'family_member'
}

@Entity('user_subscriptions')
@Check(`"tier" IN ('basic', 'pro', 'family')`)
@Check(`"status" IN ('active', 'expired', 'cancelled', 'trial', 'grace_period')`)
@Check(`"source" IN ('manual', 'promo', 'paid', 'family_member')`)
export class UserSubscription {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column('uuid', { name: 'user_id' })
  @Index()
  @ApiProperty()
  userId: string;

  @Column({
    type: 'enum',
    enum: SubscriptionTier,
    default: SubscriptionTier.BASIC
  })
  @ApiProperty({ enum: SubscriptionTier })
  tier: SubscriptionTier;

  @Column({
    type: 'enum',
    enum: SubscriptionStatus,
    default: SubscriptionStatus.ACTIVE
  })
  @ApiProperty({ enum: SubscriptionStatus })
  status: SubscriptionStatus;

  @Column({
    type: 'enum',
    enum: SubscriptionSource,
    default: SubscriptionSource.MANUAL
  })
  @ApiProperty({ enum: SubscriptionSource })
  source: SubscriptionSource;

  @Column('uuid', { name: 'family_id', nullable: true })
  @ApiProperty({ nullable: true })
  familyId?: string;

  @Column('timestamp', { name: 'started_at', nullable: true })
  @ApiProperty({ nullable: true })
  startedAt?: Date;

  @Column('timestamp', { name: 'expires_at', nullable: true })
  @ApiProperty({ nullable: true })
  expiresAt?: Date;

  @Column('timestamp', { name: 'trial_ends_at', nullable: true })
  @ApiProperty({ nullable: true })
  trialEndsAt?: Date;

  @Column('timestamp', { name: 'grace_period_ends_at', nullable: true })
  @ApiProperty({ nullable: true })
  gracePeriodEndsAt?: Date;

  @Column('boolean', { name: 'auto_renew', default: false })
  @ApiProperty({ default: false })
  autoRenew: boolean;

  @Column('jsonb', { name: 'metadata', nullable: true })
  @ApiProperty({ nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  // Virtual properties for easier access
  get isActive(): boolean {
    return this.status === SubscriptionStatus.ACTIVE;
  }

  get isTrial(): boolean {
    return this.status === SubscriptionStatus.TRIAL;
  }

  get isExpired(): boolean {
    return this.status === SubscriptionStatus.EXPIRED;
  }

  get isInGracePeriod(): boolean {
    return this.status === SubscriptionStatus.GRACE_PERIOD;
  }

  get isProOrHigher(): boolean {
    return this.tier === SubscriptionTier.PRO || this.tier === SubscriptionTier.FAMILY;
  }

  get isFamilyMember(): boolean {
    return this.tier === SubscriptionTier.FAMILY;
  }
}
