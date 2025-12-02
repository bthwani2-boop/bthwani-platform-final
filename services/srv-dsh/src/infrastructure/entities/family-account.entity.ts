import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, OneToMany, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum FamilySubscriptionStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  TRIAL = 'trial',
  GRACE_PERIOD = 'grace_period'
}

export enum FamilyPointsMode {
  SHARED = 'shared',
  INDIVIDUAL = 'individual',
  MIXED = 'mixed'
}

@Entity('family_accounts')
export class FamilyAccount {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column('varchar', { length: 100 })
  @ApiProperty()
  familyName: string;

  @Column('uuid', { name: 'owner_user_id' })
  @Index()
  @ApiProperty()
  ownerUserId: string;

  @Column({
    type: 'enum',
    enum: FamilySubscriptionStatus,
    default: FamilySubscriptionStatus.ACTIVE
  })
  @ApiProperty({ enum: FamilySubscriptionStatus })
  subscriptionStatus: FamilySubscriptionStatus;

  @Column('timestamp', { name: 'subscription_started_at', nullable: true })
  @ApiProperty({ nullable: true })
  subscriptionStartedAt?: Date;

  @Column('timestamp', { name: 'subscription_expires_at', nullable: true })
  @ApiProperty({ nullable: true })
  subscriptionExpiresAt?: Date;

  @Column('timestamp', { name: 'trial_ends_at', nullable: true })
  @ApiProperty({ nullable: true })
  trialEndsAt?: Date;

  @Column('timestamp', { name: 'grace_period_ends_at', nullable: true })
  @ApiProperty({ nullable: true })
  gracePeriodEndsAt?: Date;

  @Column('integer', { name: 'max_members', default: 10 })
  @ApiProperty({ default: 10 })
  maxMembers: number;

  @Column('integer', { name: 'current_members', default: 1 })
  @ApiProperty({ default: 1 })
  currentMembers: number;

  @Column('integer', { name: 'points_balance', default: 0 })
  @ApiProperty({ default: 0 })
  pointsBalance: number;

  @Column('decimal', { name: 'monthly_discount_used', precision: 10, scale: 2, default: 0 })
  @ApiProperty({ default: 0 })
  monthlyDiscountUsed: number;

  @Column({
    type: 'enum',
    enum: FamilyPointsMode,
    default: FamilyPointsMode.SHARED
  })
  @ApiProperty({ enum: FamilyPointsMode })
  pointsMode: FamilyPointsMode;

  @Column('boolean', { name: 'auto_renew', default: false })
  @ApiProperty({ default: false })
  autoRenew: boolean;

  @Column('jsonb', { name: 'settings', nullable: true })
  @ApiProperty({ nullable: true })
  settings?: Record<string, any>;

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
  get isActive(): boolean {
    return this.subscriptionStatus === FamilySubscriptionStatus.ACTIVE;
  }

  get isTrial(): boolean {
    return this.subscriptionStatus === FamilySubscriptionStatus.TRIAL;
  }

  get isExpired(): boolean {
    return this.subscriptionStatus === FamilySubscriptionStatus.EXPIRED;
  }

  get isInGracePeriod(): boolean {
    return this.subscriptionStatus === FamilySubscriptionStatus.GRACE_PERIOD;
  }

  get canAddMembers(): boolean {
    return this.currentMembers < this.maxMembers;
  }

  get remainingMemberSlots(): number {
    return Math.max(0, this.maxMembers - this.currentMembers);
  }

  get hasSharedPoints(): boolean {
    return this.pointsMode === FamilyPointsMode.SHARED;
  }

  get hasIndividualPoints(): boolean {
    return this.pointsMode === FamilyPointsMode.INDIVIDUAL;
  }

  get hasMixedPoints(): boolean {
    return this.pointsMode === FamilyPointsMode.MIXED;
  }
}
