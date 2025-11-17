import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsNumber, Min, Max, Matches } from 'class-validator';
import { Type } from 'class-transformer';

export enum HeatmapType {
  DEMAND = 'demand',
  SUPPLY = 'supply',
  BALANCE = 'balance',
}

export enum TimeBucket {
  NOW = 'now',
  LAST_15M = '15m',
  LAST_1H = '1h',
  TODAY = 'today',
  WEEK = 'week',
}

export enum ServiceFilter {
  DSH = 'dsh',
  AMN = 'amn',
  ALL = 'all',
}

export class HeatmapQueryDto {
  @ApiProperty({
    description: 'نوع الخريطة الحرارية',
    enum: HeatmapType,
    example: HeatmapType.DEMAND,
  })
  @IsEnum(HeatmapType)
  type: HeatmapType;

  @ApiPropertyOptional({
    description: 'فلترة حسب الخدمة',
    enum: ServiceFilter,
    default: ServiceFilter.ALL,
    example: ServiceFilter.ALL,
  })
  @IsOptional()
  @IsEnum(ServiceFilter)
  service?: ServiceFilter = ServiceFilter.ALL;

  @ApiPropertyOptional({
    description: 'الفترة الزمنية',
    enum: TimeBucket,
    default: TimeBucket.NOW,
    example: TimeBucket.NOW,
  })
  @IsOptional()
  @IsEnum(TimeBucket)
  time_bucket?: TimeBucket = TimeBucket.NOW;

  @ApiPropertyOptional({
    description: 'رمز المدينة',
    example: 'sanaa',
  })
  @IsOptional()
  @IsString()
  city_code?: string;

  @ApiPropertyOptional({
    description: 'حدود المنطقة (north,south,east,west)',
    example: '15.3523,15.3473,44.2067,44.2017',
    pattern: '^-?\\d+\\.?\\d*,-?\\d+\\.?\\d*,-?\\d+\\.?\\d*,-?\\d+\\.?\\d*$',
  })
  @IsOptional()
  @IsString()
  @Matches(/^-?\d+\.?\d*,-?\d+\.?\d*,-?\d+\.?\d*,-?\d+\.?\d*$/, {
    message: 'bounds must be in format: north,south,east,west',
  })
  bounds?: string;

  @ApiPropertyOptional({
    description: 'الحد الأقصى لعدد المربعات',
    default: 1000,
    minimum: 1,
    maximum: 5000,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(5000)
  max_tiles?: number = 1000;
}

export class CaptainHeatmapQueryDto {
  @ApiPropertyOptional({
    description: 'فلترة حسب الخدمة',
    enum: ServiceFilter,
    default: ServiceFilter.ALL,
  })
  @IsOptional()
  @IsEnum(ServiceFilter)
  service?: ServiceFilter = ServiceFilter.ALL;

  @ApiProperty({
    description: 'حدود المنطقة الحالية (north,south,east,west)',
    example: '15.3523,15.3473,44.2067,44.2017',
    pattern: '^-?\\d+\\.?\\d*,-?\\d+\\.?\\d*,-?\\d+\\.?\\d*,-?\\d+\\.?\\d*$',
  })
  @IsString()
  @Matches(/^-?\d+\.?\d*,-?\d+\.?\d*,-?\d+\.?\d*,-?\d+\.?\d*$/, {
    message: 'bounds must be in format: north,south,east,west',
  })
  bounds: string;
}

export class PartnerHeatmapQueryDto {
  @ApiPropertyOptional({
    description: 'الفترة الزمنية',
    enum: TimeBucket,
    default: TimeBucket.WEEK,
    enumName: 'TimeBucket',
  })
  @IsOptional()
  @IsEnum(TimeBucket)
  time_bucket?: TimeBucket = TimeBucket.WEEK;
}

