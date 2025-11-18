import { IsString, IsDateString, IsNumber, IsOptional, IsEnum, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AssetCategory } from '../../../domain';

export class CreateAssetDto {
  @ApiProperty({ description: 'Asset code' })
  @IsString()
  asset_code!: string;

  @ApiProperty({ description: 'Asset name' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Asset category', enum: AssetCategory })
  @IsEnum(AssetCategory)
  category!: AssetCategory;

  @ApiProperty({ description: 'Purchase date' })
  @IsDateString()
  purchase_date!: string;

  @ApiProperty({ description: 'Purchase cost (in YER fils)' })
  @IsNumber()
  @Min(0)
  purchase_cost!: number;

  @ApiProperty({ description: 'Useful life in months' })
  @IsNumber()
  @Min(1)
  useful_life_months!: number;

  @ApiProperty({ description: 'Residual value (in YER fils)', required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  residual_value?: number;

  @ApiProperty({ description: 'Ledger account ID for cost', required: false })
  @IsOptional()
  @IsString()
  ledger_account_cost_id?: string;

  @ApiProperty({ description: 'Ledger account ID for depreciation', required: false })
  @IsOptional()
  @IsString()
  ledger_account_depr_id?: string;

  @ApiProperty({ description: 'Description', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

