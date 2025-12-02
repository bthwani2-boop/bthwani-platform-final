import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { SubscriptionTier, SubscriptionStatus, SubscriptionSource } from '../../../infrastructure/entities/user-subscription.entity';

export class SubscriptionDto {
  @ApiProperty({ enum: SubscriptionTier })
  tier: SubscriptionTier;

  @ApiProperty({ enum: SubscriptionStatus })
  status: SubscriptionStatus;

  @ApiProperty({ enum: SubscriptionSource })
  source: SubscriptionSource;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  familyId?: string;

  @ApiPropertyOptional()
  startedAt?: Date;

  @ApiPropertyOptional()
  expiresAt?: Date;

  @ApiPropertyOptional()
  trialEndsAt?: Date;

  @ApiPropertyOptional()
  gracePeriodEndsAt?: Date;

  @ApiProperty()
  autoRenew: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class SubscriptionPlanDto {
  @ApiProperty({ enum: SubscriptionTier })
  tier: SubscriptionTier;

  @ApiProperty()
  name: string;

  @ApiProperty()
  price: number;

  @ApiProperty()
  currency: string;

  @ApiProperty()
  durationMonths: number;

  @ApiProperty({ type: [String] })
  features: string[];

  @ApiPropertyOptional()
  isPopular?: boolean;
}

export class UpgradeSubscriptionDto {
  @ApiProperty({ enum: SubscriptionTier })
  @IsEnum(SubscriptionTier)
  newTier: SubscriptionTier;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentMethod?: string;
}

export class SubscriptionUpgradePreviewDto {
  @ApiProperty({ enum: SubscriptionTier })
  currentTier: SubscriptionTier;

  @ApiProperty({ enum: SubscriptionTier })
  newTier: SubscriptionTier;

  @ApiProperty()
  priceDifference: number;

  @ApiProperty()
  proratedAmount: number;

  @ApiProperty()
  effectiveDate: Date;

  @ApiProperty({ type: [String] })
  featuresGained: string[];

  @ApiProperty({ type: [String] })
  featuresLost: string[];
}
