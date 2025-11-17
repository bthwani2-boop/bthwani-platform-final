import {
  IsArray,
  ValidateNested,
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  Max,
  Length,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ZonePointDto {
  @ApiProperty({
    description: 'Latitude of zone boundary point',
    example: 15.3694,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({
    description: 'Longitude of zone boundary point',
    example: 44.1910,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;
}

export class ZoneDto {
  @ApiProperty({
    description: 'Zone name',
    example: 'منطقة الزبيري',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  name: string;

  @ApiProperty({
    description: 'Zone polygon coordinates (minimum 3 points)',
    type: [ZonePointDto],
    example: [
      { latitude: 15.3694, longitude: 44.1910 },
      { latitude: 15.3700, longitude: 44.1920 },
      { latitude: 15.3680, longitude: 44.1930 },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ZonePointDto)
  polygon: ZonePointDto[];
}

export class SetZonesDto {
  @ApiProperty({
    description: 'Coverage zones',
    type: [ZoneDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ZoneDto)
  zones: ZoneDto[];
}

