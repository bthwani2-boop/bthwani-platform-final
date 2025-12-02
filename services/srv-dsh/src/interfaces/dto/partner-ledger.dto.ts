import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsNumber, IsUUID, IsArray, IsDateString, Min, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';
import { PartnerEntryType, PartnerEntryStatus, PartnerEntryTag } from '../../../infrastructure/entities/partner-private-entry.entity';

export class CreateEntryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  storeId?: string;

  @ApiProperty({ enum: PartnerEntryType })
  @IsEnum(PartnerEntryType)
  type: PartnerEntryType;

  @ApiProperty()
  @IsString()
  counterpartyName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional({ type: [String], enum: PartnerEntryTag })
  @IsOptional()
  @IsArray()
  @IsEnum(PartnerEntryTag, { each: true })
  tags?: PartnerEntryTag[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  attachmentUrl?: string;
}

export class UpdateEntryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  counterpartyName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional({ type: [String], enum: PartnerEntryTag })
  @IsOptional()
  @IsArray()
  @IsEnum(PartnerEntryTag, { each: true })
  tags?: PartnerEntryTag[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  attachmentUrl?: string;
}

export class AddPaymentDto {
  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class PartnerEntryDto {
  @ApiProperty()
  @IsUUID()
  id: string;

  @ApiPropertyOptional()
  @IsUUID()
  storeId?: string;

  @ApiProperty({ enum: PartnerEntryType })
  type: PartnerEntryType;

  @ApiProperty({ enum: PartnerEntryStatus })
  status: PartnerEntryStatus;

  @ApiProperty()
  counterpartyName: string;

  @ApiPropertyOptional()
  amount?: number;

  @ApiProperty()
  paidAmount: number;

  @ApiProperty()
  description: string;

  @ApiPropertyOptional()
  dueDate?: Date;

  @ApiPropertyOptional({ type: [String], enum: PartnerEntryTag })
  tags?: PartnerEntryTag[];

  @ApiPropertyOptional()
  attachmentUrl?: string;

  @ApiPropertyOptional()
  @IsUUID()
  createdByUserId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  lastModifiedByUserId?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  // Virtual properties
  @ApiProperty()
  remainingAmount: number;

  @ApiProperty()
  isOverdue: boolean;

  @ApiProperty()
  daysOverdue: number;

  @ApiProperty()
  paymentStatusText: string;

  @ApiProperty()
  typeText: string;
}

export class BalanceSummaryDto {
  @ApiProperty()
  totalReceivables: number;

  @ApiProperty()
  totalPayables: number;

  @ApiProperty()
  netBalance: number;

  @ApiProperty()
  overdueReceivables: number;

  @ApiProperty()
  overduePayables: number;
}

export class MonthlySummaryDto {
  @ApiProperty()
  expenses: number;

  @ApiProperty()
  income: number;

  @ApiProperty()
  netCashFlow: number;
}

export class QuickStatsDto {
  @ApiProperty({ description: 'كم عليّ لموردين وغيرهم' })
  whatIOwe: number;

  @ApiProperty({ description: 'كم لي على الزبائن والجهات' })
  whatTheyOweMe: number;

  @ApiProperty({ description: 'كم صرفت هذا الشهر' })
  monthlyExpenses: number;

  @ApiProperty({ description: 'كم دخل خارج بثواني هذا الشهر' })
  monthlyIncome: number;

  @ApiProperty({ description: 'عدد الديون المتأخرة' })
  overdueDebts: number;
}
