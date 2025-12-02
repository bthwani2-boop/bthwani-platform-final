import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum RatingType {
  DELIVERY_RATING = 'delivery_rating',
  SERVICE_RATING = 'service_rating',
  OVERALL_RATING = 'overall_rating',
}

@Entity('captain_ratings')
@Check(`"rating_type" IN ('delivery_rating', 'service_rating', 'overall_rating')`)
@Check(`"rating" >= 1 AND "rating" <= 5`)
export class CaptainRating {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column('uuid', { name: 'captain_id' })
  @Index()
  @ApiProperty()
  captainId: string;

  @Column('uuid', { name: 'order_id' })
  @Index()
  @ApiProperty()
  orderId: string;

  @Column('uuid', { name: 'customer_id' })
  @Index()
  @ApiProperty()
  customerId: string;

  @Column({
    type: 'enum',
    enum: RatingType,
    default: RatingType.OVERALL_RATING
  })
  @ApiProperty({ enum: RatingType, default: RatingType.OVERALL_RATING })
  ratingType: RatingType = RatingType.OVERALL_RATING;

  @Column('integer')
  @ApiProperty()
  rating: number; // 1-5 stars

  @Column('text', { nullable: true })
  @ApiProperty({ nullable: true })
  comment?: string;

  @Column('jsonb', { name: 'rating_details', nullable: true })
  @ApiProperty({ nullable: true })
  ratingDetails?: {
    timeliness?: number;      // 1-5 (كان في الوقت)
    professionalism?: number; // 1-5 (الاحترافية)
    communication?: number;   // 1-5 (التواصل)
    package_condition?: number; // 1-5 (حالة الطرد)
  };

  @Column('boolean', { name: 'is_public', default: true })
  @ApiProperty({ default: true })
  isPublic: boolean = true;

  @Column('boolean', { name: 'requires_followup', default: false })
  @ApiProperty({ default: false })
  requiresFollowup: boolean = false;

  @Column('varchar', { length: 500, nullable: true })
  @ApiProperty({ nullable: true })
  followupNotes?: string;

  @Column('uuid', { name: 'reviewed_by_user_id', nullable: true })
  @ApiProperty({ nullable: true })
  reviewedByUserId?: string;

  @Column('timestamp', { name: 'reviewed_at', nullable: true })
  @ApiProperty({ nullable: true })
  reviewedAt?: Date;

  @Column('jsonb', { name: 'metadata', nullable: true })
  @ApiProperty({ nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  // Virtual properties
  get isPositive(): boolean {
    return this.rating >= 4;
  }

  get isNegative(): boolean {
    return this.rating <= 2;
  }

  get isNeutral(): boolean {
    return this.rating === 3;
  }

  get ratingStars(): string {
    return '⭐'.repeat(this.rating);
  }

  get ratingText(): string {
    switch (this.rating) {
      case 5: return 'ممتاز';
      case 4: return 'جيد جداً';
      case 3: return 'جيد';
      case 2: return 'سيء';
      case 1: return 'سيء جداً';
      default: return 'غير مصنف';
    }
  }

  get requiresAttention(): boolean {
    return this.rating <= 2 || this.requiresFollowup;
  }

  get averageDetailedRating(): number {
    if (!this.ratingDetails) return this.rating;

    const details = this.ratingDetails;
    const values = [
      details.timeliness,
      details.professionalism,
      details.communication,
      details.package_condition
    ].filter(v => v !== undefined) as number[];

    if (values.length === 0) return this.rating;

    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  get hasDetailedRatings(): boolean {
    return this.ratingDetails !== undefined &&
           Object.values(this.ratingDetails).some(v => v !== undefined);
  }
}
