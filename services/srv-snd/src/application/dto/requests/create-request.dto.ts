import { IsString, IsOptional, IsArray, IsObject, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SndRequestType } from '../../../infrastructure/entities/request.entity';

class LocationDto {
  @ApiProperty()
  @IsString()
  lat: number;

  @ApiProperty()
  @IsString()
  lon: number;
}

export class CreateRequestDto {
  @ApiProperty({ enum: SndRequestType })
  @IsEnum(SndRequestType)
  type: SndRequestType;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  location?: LocationDto;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;
}
