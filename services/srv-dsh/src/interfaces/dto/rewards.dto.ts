import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsUUID, Min } from 'class-validator';
import { RewardTransactionType, RewardTransactionSource } from '../../../infrastructure/entities/user-rewards.entity';

export class UserRewardDto {
  @ApiProperty()
  @IsUUID()
  id: string;

  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiPropertyOptional()
  @IsUUID()
  familyId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  orderId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  relatedEntityId?: string;

  @ApiProperty({ enum: RewardTransactionType })
  transactionType: RewardTransactionType;

  @ApiProperty({ enum: RewardTransactionSource })
  source: RewardTransactionSource;

  @ApiProperty()
  points: number;

  @ApiProperty()
  balanceBefore: number;

  @ApiProperty()
  balanceAfter: number;

  @ApiPropertyOptional()
  description?: string;

  @ApiPropertyOptional()
  expiresAt?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class UserRewardsBalanceDto {
  @ApiProperty()
  personalBalance: number;

  @ApiPropertyOptional()
  familyBalance?: number;

  @ApiProperty()
  totalAvailable: number;
}

export class RedeemPointsDto {
  @ApiProperty()
  @IsNumber()
  @Min(1)
  pointsToRedeem: number;

  @ApiPropertyOptional()
  @IsUUID()
  orderId?: string;
}

export class RedeemFamilyPointsDto {
  @ApiProperty()
  @IsUUID()
  familyId: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  pointsToRedeem: number;

  @ApiPropertyOptional()
  @IsUUID()
  orderId?: string;
}

export class EarnPointsDto {
  @ApiProperty()
  @IsUUID()
  orderId: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  orderTotal: number;

  @ApiPropertyOptional({ enum: RewardTransactionSource })
  source?: RewardTransactionSource;
}

export class UserRewardsStatsDto {
  @ApiProperty()
  totalEarned: number;

  @ApiProperty()
  totalRedeemed: number;

  @ApiProperty()
  currentBalance: number;

  @ApiProperty()
  expiringSoon: number;

  @ApiProperty()
  expired: number;

  @ApiProperty()
  transactionsCount: number;
}

export class GlobalRewardsStatsDto {
  @ApiProperty()
  totalUsersWithPoints: number;

  @ApiProperty()
  totalPointsInSystem: number;

  @ApiProperty()
  totalEarnedToday: number;

  @ApiProperty()
  totalRedeemedToday: number;

  @ApiProperty()
  expiringThisMonth: number;
}
