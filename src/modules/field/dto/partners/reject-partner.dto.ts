import {
  IsString,
  IsNotEmpty,
  IsOptional,
  Length,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RejectPartnerDto {
  @ApiProperty({
    description: 'Rejection reason',
    example: 'Incomplete documentation',
  })
  @IsString()
  @IsNotEmpty()
  @Length(10, 500)
  reason: string;

  @ApiPropertyOptional({
    description: 'Additional notes for rejection',
    example: 'Missing commercial registration certificate',
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  notes?: string;
}

