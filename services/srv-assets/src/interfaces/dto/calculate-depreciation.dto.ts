import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CalculateDepreciationDto {
  @ApiProperty({ description: 'Period (YYYY-MM format)' })
  @IsString()
  period!: string;

  @ApiProperty({ description: 'Asset IDs (optional, all active if not provided)', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  asset_ids?: string[];
}

