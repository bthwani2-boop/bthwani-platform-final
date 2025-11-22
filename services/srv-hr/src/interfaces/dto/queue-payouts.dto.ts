import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class QueuePayoutsDto {
  @ApiProperty({ description: 'Bank account ID' })
  @IsString()
  bank_account_id!: string;

  @ApiProperty({ description: 'Notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

