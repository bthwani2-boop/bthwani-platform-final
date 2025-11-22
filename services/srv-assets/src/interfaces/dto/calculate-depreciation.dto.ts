import { IsString, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CalculateDepreciationDto {
  @ApiProperty({ description: 'Asset ID' })
  @IsString()
  asset_id!: string;

  @ApiProperty({ description: 'Period (YYYY-MM-DD format)', format: 'date' })
  @IsDateString()
  period!: string;
}
