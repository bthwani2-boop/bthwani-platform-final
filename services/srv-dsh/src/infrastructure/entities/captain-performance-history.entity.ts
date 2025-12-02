import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum PerformancePeriod {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
}

@Entity('captain_performance_history')
@Check(`"period" IN ('daily', 'weekly', 'monthly', 'quarterly')`)
export class CaptainPerformanceHistory {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column('uuid', { name: 'captain_id' })
  @Index()
  @ApiProperty()
  captainId: string;

  @Column({
    type: 'enum',
    enum: PerformancePeriod
  })
  @ApiProperty({ enum: PerformancePeriod })
  period: PerformancePeriod;

  @Column('date', { name: 'period_start_date' })
  @Index()
  @ApiProperty()
  periodStartDate: Date;

  @Column('date', { name: 'period_end_date' })
  @Index()
  @ApiProperty()
  periodEndDate: Date;

  @Column('integer', { name: 'total_orders', default: 0 })
  @ApiProperty({ default: 0 })
  totalOrders: number = 0;

  @Column('integer', { name: 'completed_orders', default: 0 })
  @ApiProperty({ default: 0 })
  completedOrders: number = 0;

  @Column('integer', { name: 'cancelled_orders', default: 0 })
  @ApiProperty({ default: 0 })
  cancelledOrders: number = 0;

  @Column('integer', { name: 'accepted_orders', default: 0 })
  @ApiProperty({ default: 0 })
  acceptedOrders: number = 0;

  @Column('integer', { name: 'total_ratings', default: 0 })
  @ApiProperty({ default: 0 })
  totalRatings: number = 0;

  @Column('decimal', { precision: 3, scale: 2, name: 'average_rating', default: 0 })
  @ApiProperty({ default: 0 })
  averageRating: number = 0;

  @Column('integer', { name: 'low_ratings_count', default: 0 }) // 1-2 stars
  @ApiProperty({ default: 0 })
  lowRatingsCount: number = 0;

  @Column('integer', { name: 'high_ratings_count', default: 0 }) // 4-5 stars
  @ApiProperty({ default: 0 })
  highRatingsCount: number = 0;

  @Column('decimal', { precision: 5, scale: 2, name: 'acceptance_rate', default: 0 })
  @ApiProperty({ default: 0 })
  acceptanceRate: number = 0;

  @Column('decimal', { precision: 5, scale: 2, name: 'completion_rate', default: 0 })
  @ApiProperty({ default: 0 })
  completionRate: number = 0;

  @Column('decimal', { precision: 5, scale: 2, name: 'on_time_delivery_rate', default: 0 })
  @ApiProperty({ default: 0 })
  onTimeDeliveryRate: number = 0;

  @Column('integer', { name: 'violations_count', default: 0 })
  @ApiProperty({ default: 0 })
  violationsCount: number = 0;

  @Column('integer', { name: 'customer_complaints', default: 0 })
  @ApiProperty({ default: 0 })
  customerComplaints: number = 0;

  @Column('decimal', { precision: 8, scale: 2, name: 'average_delivery_time_minutes', default: 0 })
  @ApiProperty({ default: 0 })
  averageDeliveryTimeMinutes: number = 0;

  @Column('decimal', { precision: 8, scale: 2, name: 'total_distance_km', default: 0 })
  @ApiProperty({ default: 0 })
  totalDistanceKm: number = 0;

  @Column('decimal', { precision: 8, scale: 2, name: 'average_distance_per_order', default: 0 })
  @ApiProperty({ default: 0 })
  averageDistancePerOrder: number = 0;

  @Column('decimal', { precision: 10, scale: 2, name: 'total_cod_amount', default: 0 })
  @ApiProperty({ default: 0 })
  totalCodAmount: number = 0;

  @Column('integer', { name: 'cod_transactions_count', default: 0 })
  @ApiProperty({ default: 0 })
  codTransactionsCount: number = 0;

  @Column('jsonb', { name: 'performance_score_breakdown', nullable: true })
  @ApiProperty({ nullable: true })
  performanceScoreBreakdown?: {
    orderCompletionScore: number;
    customerSatisfactionScore: number;
    timelinessScore: number;
    reliabilityScore: number;
    overallScore: number;
  };

  @Column('varchar', { length: 20, name: 'tier_at_period_end', nullable: true })
  @ApiProperty({ nullable: true })
  tierAtPeriodEnd?: string;

  @Column('jsonb', { name: 'achievements', nullable: true })
  @ApiProperty({ nullable: true })
  achievements?: string[]; // مثل: 'perfect_week', 'high_rated', 'fast_delivery'

  @Column('text', { name: 'notes', nullable: true })
  @ApiProperty({ nullable: true })
  notes?: string;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  // Virtual properties
  get periodDisplayName(): string {
    switch (this.period) {
      case PerformancePeriod.DAILY: return 'يومي';
      case PerformancePeriod.WEEKLY: return 'أسبوعي';
      case PerformancePeriod.MONTHLY: return 'شهري';
      case PerformancePeriod.QUARTERLY: return 'ربع سنوي';
      default: return this.period;
    }
  }

  get completionPercentage(): number {
    return this.totalOrders > 0 ? (this.completedOrders / this.totalOrders) * 100 : 0;
  }

  get acceptancePercentage(): number {
    return this.totalOrders > 0 ? (this.acceptedOrders / this.totalOrders) * 100 : 0;
  }

  get onTimeDeliveryPercentage(): number {
    return this.completedOrders > 0 ? (this.onTimeDeliveryRate * 100) : 0;
  }

  get ratingStars(): string {
    const stars = Math.floor(this.averageRating);
    return '⭐'.repeat(stars) + (this.averageRating % 1 >= 0.5 ? '⭐' : '');
  }

  get isHighPerformer(): boolean {
    return this.averageRating >= 4.5 &&
           this.completionRate >= 0.95 &&
           this.onTimeDeliveryRate >= 0.9 &&
           this.violationsCount === 0;
  }

  get isLowPerformer(): boolean {
    return this.averageRating < 3.5 ||
           this.completionRate < 0.8 ||
           this.onTimeDeliveryRate < 0.7 ||
           this.violationsCount > 5;
  }

  get performanceGrade(): string {
    if (this.isHighPerformer) return 'ممتاز';
    if (this.averageRating >= 4.0 && this.completionRate >= 0.9) return 'جيد جداً';
    if (this.averageRating >= 3.5 && this.completionRate >= 0.8) return 'جيد';
    if (this.averageRating >= 3.0) return 'مقبول';
    return 'يحتاج تحسين';
  }
}
