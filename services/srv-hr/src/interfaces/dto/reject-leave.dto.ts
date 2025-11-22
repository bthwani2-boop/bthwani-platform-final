import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectLeaveDto {
  @ApiProperty({ description: 'Rejection notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

