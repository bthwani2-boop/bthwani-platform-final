import { IsOptional, IsString, IsEnum, IsInt, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { SndRequestStatus, SndRequestType } from '../../../infrastructure/entities/request.entity';

export class ListRequestsDto {
  @ApiPropertyOptional({ enum: SndRequestStatus })
  @IsOptional()
  @IsEnum(SndRequestStatus)
  status?: SndRequestStatus;

  @ApiPropertyOptional({ enum: SndRequestType })
  @IsOptional()
  @IsEnum(SndRequestType)
  type?: SndRequestType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  requester_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assigned_provider_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  @Min(0)
  offset?: number = 0;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 50;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cursor?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;
}
