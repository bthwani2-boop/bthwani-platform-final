import { IsEnum, IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { LedgerAccountType } from '../../../domain';

export class CreateLedgerAccountDto {
  @ApiProperty({ description: 'Account code (e.g., 1101)' })
  @IsString()
  code!: string;

  @ApiProperty({ description: 'Account name in Arabic' })
  @IsString()
  name_ar!: string;

  @ApiProperty({ description: 'Account name in English' })
  @IsString()
  name_en!: string;

  @ApiProperty({ description: 'Account type', enum: LedgerAccountType })
  @IsEnum(LedgerAccountType)
  type!: LedgerAccountType;

  @ApiProperty({ description: 'Parent account ID', required: false })
  @IsOptional()
  @IsString()
  parent_id?: string;

  @ApiProperty({ description: 'Is postable account', required: false, default: true })
  @IsOptional()
  @IsBoolean()
  is_postable?: boolean;

  @ApiProperty({ description: 'Dimension tags', required: false })
  @IsOptional()
  dimension_tags?: Record<string, string>;

  @ApiProperty({ description: 'Description', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

