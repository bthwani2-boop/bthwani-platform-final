import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SndRequestStatus } from '../../../infrastructure/entities/request.entity';

export class UpdateRequestStatusDto {
  @ApiProperty({ enum: SndRequestStatus })
  @IsEnum(SndRequestStatus)
  status: SndRequestStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}
