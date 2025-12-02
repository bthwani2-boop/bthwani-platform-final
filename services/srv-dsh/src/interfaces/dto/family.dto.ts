import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsUUID, Length, Min, Max } from 'class-validator';
import { FamilySubscriptionStatus, FamilyPointsMode } from '../../../infrastructure/entities/family-account.entity';
import { FamilyMemberRole, FamilyMemberStatus } from '../../../infrastructure/entities/family-member.entity';

export class CreateFamilyDto {
  @ApiProperty()
  @IsString()
  @Length(2, 100)
  familyName: string;

  @ApiPropertyOptional({ enum: FamilyPointsMode })
  @IsOptional()
  @IsEnum(FamilyPointsMode)
  pointsMode?: FamilyPointsMode;

  @ApiPropertyOptional()
  @IsOptional()
  @Min(2)
  @Max(10)
  maxMembers?: number;
}

export class FamilyAccountDto {
  @ApiProperty()
  @IsUUID()
  id: string;

  @ApiProperty()
  familyName: string;

  @ApiProperty()
  @IsUUID()
  ownerUserId: string;

  @ApiProperty({ enum: FamilySubscriptionStatus })
  subscriptionStatus: FamilySubscriptionStatus;

  @ApiPropertyOptional()
  subscriptionStartedAt?: Date;

  @ApiPropertyOptional()
  subscriptionExpiresAt?: Date;

  @ApiPropertyOptional()
  trialEndsAt?: Date;

  @ApiPropertyOptional()
  gracePeriodEndsAt?: Date;

  @ApiProperty()
  maxMembers: number;

  @ApiProperty()
  currentMembers: number;

  @ApiProperty()
  pointsBalance: number;

  @ApiProperty()
  monthlyDiscountUsed: number;

  @ApiProperty({ enum: FamilyPointsMode })
  pointsMode: FamilyPointsMode;

  @ApiProperty()
  autoRenew: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class FamilyMemberDto {
  @ApiProperty()
  @IsUUID()
  id: string;

  @ApiProperty()
  @IsUUID()
  familyId: string;

  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiProperty({ enum: FamilyMemberRole })
  role: FamilyMemberRole;

  @ApiProperty({ enum: FamilyMemberStatus })
  status: FamilyMemberStatus;

  @ApiProperty()
  invitedAt: Date;

  @ApiPropertyOptional()
  joinedAt?: Date;

  @ApiPropertyOptional()
  lastActivityAt?: Date;

  @ApiPropertyOptional()
  @IsUUID()
  invitedByUserId?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class InviteFamilyMemberDto {
  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({ enum: FamilyMemberRole })
  @IsOptional()
  @IsEnum(FamilyMemberRole)
  role?: FamilyMemberRole;
}

export class ChangeFamilyMemberRoleDto {
  @ApiProperty({ enum: FamilyMemberRole })
  @IsEnum(FamilyMemberRole)
  newRole: FamilyMemberRole;
}

export class FamilyWithMembersDto extends FamilyAccountDto {
  @ApiProperty({ type: [FamilyMemberDto] })
  members: FamilyMemberDto[];
}

export class FamilyPointsDto {
  @ApiProperty()
  balance: number;

  @ApiProperty({ enum: FamilyPointsMode })
  mode: FamilyPointsMode;
}

export class FamilyStatsDto {
  @ApiProperty()
  family: {
    id: string;
    name: string;
    pointsBalance: number;
    monthlyDiscountUsed: number;
    pointsMode: FamilyPointsMode;
  };

  @ApiProperty()
  members: {
    total: number;
    active: number;
    pending: number;
    owners: number;
    admins: number;
    members: number;
  };
}
