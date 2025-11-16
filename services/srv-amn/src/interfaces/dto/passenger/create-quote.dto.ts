import { IsNotEmpty, ValidateNested, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { GeoPointDto } from '../common/geo-point.dto';

export class CreateQuoteDto {
  @ApiProperty({ description: 'Pickup location', type: GeoPointDto })
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => GeoPointDto)
  pickup_location!: GeoPointDto;

  @ApiProperty({ description: 'Dropoff location', type: GeoPointDto })
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => GeoPointDto)
  dropoff_location!: GeoPointDto;

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}

