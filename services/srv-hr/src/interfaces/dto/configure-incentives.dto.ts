import { IsNumber, IsOptional, IsString, IsObject, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConfigureIncentivesDto {
  @ApiProperty({ description: 'Pool amount' })
  @IsNumber()
  @Min(0)
  pool_amount!: number;

  @ApiProperty({ description: 'Currency', required: false, default: 'YER' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ description: 'Incentive rules', required: false })
  @IsOptional()
  @IsObject()
  rules?: Record<string, unknown>;
}

