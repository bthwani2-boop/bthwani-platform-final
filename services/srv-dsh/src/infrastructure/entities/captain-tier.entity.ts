import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum CaptainTier {
  SILVER = 'silver',
  GOLD = 'gold',
}

export enum CaptainTierChangeReason {
  PERFORMANCE_UPGRADE = 'performance_upgrade',
  PERFORMANCE_DOWNGRADE = 'performance_downgrade',
  INITIAL_ASSIGNMENT = 'initial_assignment',
  MANUAL_OVERRIDE = 'manual_override',
}

@Entity('captain_tiers')
@Check(`"tier" IN ('silver', 'gold')`)
@Check(`"change_reason" IN ('performance_upgrade', 'performance_downgrade', 'initial_assignment', 'manual_override')`)
export class CaptainTier {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column('uuid', { name: 'captain_id' })
  @Index()
  @ApiProperty()
  captainId: string;

  @Column({
    type: 'enum',
    enum: CaptainTier
  })
  @ApiProperty({ enum: CaptainTier })
  tier: CaptainTier;

  @Column('decimal', { precision: 3, scale: 2, name: 'current_rating', default: 0 })
  @ApiProperty({ default: 0 })
  currentRating: number = 0;

  @Column('integer', { name: 'completed_orders_30d', default: 0 })
  @ApiProperty({ default: 0 })
  completedOrders30d: number = 0;

  @Column('decimal', { precision: 5, scale: 2, name: 'acceptance_rate_30d', default: 0 })
  @ApiProperty({ default: 0 })
  acceptanceRate30d: number = 0;

  @Column('decimal', { precision: 5, scale: 2, name: 'on_time_delivery_rate_30d', default: 0 })
  @ApiProperty({ default: 0 })
  onTimeDeliveryRate30d: number = 0;

  @Column('integer', { name: 'violations_count_30d', default: 0 })
  @ApiProperty({ default: 0 })
  violationsCount30d: number = 0;

  @Column('boolean', { name: 'is_active', default: true })
  @ApiProperty({ default: true })
  isActive: boolean = true;

  @Column('timestamp', { name: 'tier_updated_at' })
  @ApiProperty()
  tierUpdatedAt: Date;

  @Column({
    type: 'enum',
    enum: CaptainTierChangeReason,
    name: 'last_change_reason'
  })
  @ApiProperty({ enum: CaptainTierChangeReason })
  lastChangeReason: CaptainTierChangeReason;

  @Column('text', { name: 'change_notes', nullable: true })
  @ApiProperty({ nullable: true })
  changeNotes?: string;

  @Column('jsonb', { name: 'performance_metrics', nullable: true })
  @ApiProperty({ nullable: true })
  performanceMetrics?: {
    totalOrders: number;
    totalRatings: number;
    averageRating: number;
    lowRatingCount: number;
    highRatingCount: number;
    cancellationRate: number;
    averageDeliveryTime: number;
    customerComplaints: number;
  };

  @Column('jsonb', { name: 'tier_requirements_check', nullable: true })
  @ApiProperty({ nullable: true })
  tierRequirementsCheck?: {
    meetsOrderCount: boolean;
    meetsRating: boolean;
    meetsAcceptanceRate: boolean;
    meetsOnTimeRate: boolean;
    meetsViolationThreshold: boolean;
    lastCheckedAt: Date;
  };

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  // Virtual properties
  get isGold(): boolean {
    return this.tier === CaptainTier.GOLD;
  }

  get isSilver(): boolean {
    return this.tier === CaptainTier.SILVER;
  }

  get tierDisplayName(): string {
    switch (this.tier) {
      case CaptainTier.GOLD: return 'ذهبي';
      case CaptainTier.SILVER: return 'فضي';
      default: return this.tier;
    }
  }

  get ratingStars(): string {
    const stars = Math.floor(this.currentRating);
    return '⭐'.repeat(stars) + (this.currentRating % 1 >= 0.5 ? '⭐' : '');
  }

  get meetsGoldRequirements(): boolean {
    return this.tierRequirementsCheck?.meetsOrderCount &&
           this.tierRequirementsCheck?.meetsRating &&
           this.tierRequirementsCheck?.meetsAcceptanceRate &&
           this.tierRequirementsCheck?.meetsOnTimeRate &&
           this.tierRequirementsCheck?.meetsViolationThreshold;
  }

  get daysSinceLastTierChange(): number {
    const diffTime = new Date().getTime() - this.tierUpdatedAt.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get shouldDowngradeToSilver(): boolean {
    if (this.tier !== CaptainTier.GOLD) return false;

    return this.completedOrders30d < 100 ||
           this.currentRating < 4.5 ||
           this.violationsCount30d > 3 ||
           this.acceptanceRate30d < 0.8 ||
           this.onTimeDeliveryRate30d < 0.85;
  }
}
