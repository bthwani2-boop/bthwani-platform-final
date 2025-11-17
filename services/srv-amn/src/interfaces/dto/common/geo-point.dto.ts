import { IsNumber, Min, Max, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GeoPointDto {
  @ApiProperty({ description: 'Latitude', example: 15.3694, minimum: -90, maximum: 90 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat!: number;

  @ApiProperty({ description: 'Longitude', example: 44.191, minimum: -180, maximum: 180 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng!: number;

  @ApiProperty({ description: 'City code', example: 'SANA', required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ description: 'Region code', example: 'SANA_REGION', required: false })
  @IsOptional()
  @IsString()
  region?: string;
}

