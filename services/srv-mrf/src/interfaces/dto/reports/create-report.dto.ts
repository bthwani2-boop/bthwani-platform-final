import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsArray,
  ValidateNested,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ReportType } from '../../../infrastructure/entities/report.entity';

export class GeoLocationDto {
  @ApiProperty({ description: 'Latitude', example: 15.3694 })
  @IsNotEmpty()
  lat!: number;

  @ApiProperty({ description: 'Longitude', example: 44.191 })
  @IsNotEmpty()
  lng!: number;

  @ApiProperty({ description: 'Address', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'City', required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ description: 'District', required: false })
  @IsOptional()
  @IsString()
  district?: string;
}

export class CreateReportDto {
  @ApiProperty({ description: 'Report type', enum: ReportType, example: 'lost' })
  @IsEnum(ReportType)
  @IsNotEmpty()
  type!: ReportType;

  @ApiProperty({ description: 'Item description', example: 'Black iPhone 13 Pro Max' })
  @IsString()
  @IsNotEmpty()
  item_description!: string;

  @ApiProperty({ description: 'Detailed description', required: false })
  @IsOptional()
  @IsString()
  detailed_description?: string;

  @ApiProperty({ description: 'Item images URLs', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  item_images?: string[];

  @ApiProperty({
    description: 'Location where item was lost/found',
    type: GeoLocationDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => GeoLocationDto)
  location?: GeoLocationDto;

  @ApiProperty({ description: 'Date when item was lost/found', required: false })
  @IsOptional()
  @IsDateString()
  lost_or_found_date?: string;

  @ApiProperty({ description: 'Contact phone', required: false })
  @IsOptional()
  @IsString()
  contact_phone?: string;

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}
