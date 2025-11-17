import {
  IsNumber,
  IsString,
  IsNotEmpty,
  IsOptional,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SetCommissionDto {
  @ApiProperty({
    description: 'Commission rate (percentage)',
    example: 15.5,
    minimum: 0,
    maximum: 100,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  commission_rate: number;

  @ApiProperty({
    description: 'Commission type',
    example: 'percentage',
    enum: ['percentage', 'fixed', 'tiered'],
  })
  @IsString()
  @IsNotEmpty()
  commission_type: string;

  @ApiPropertyOptional({
    description: 'Minimum order amount (in YER)',
    example: 10000,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minimum_order?: number;
}

