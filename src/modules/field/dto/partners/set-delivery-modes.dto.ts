import {
  IsArray,
  ValidateNested,
  IsString,
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DeliveryModeDto {
  @ApiProperty({
    description: 'Delivery mode type',
    example: 'standard',
    enum: ['standard', 'express', 'scheduled', 'pickup'],
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Whether this mode is enabled',
    example: true,
  })
  @IsBoolean()
  enabled: boolean;

  @ApiPropertyOptional({
    description: 'Mode-specific settings',
    example: {
      max_distance_km: 10,
      delivery_fee: 5000,
      estimated_hours: 2,
    },
  })
  @IsOptional()
  @IsObject()
  settings?: Record<string, unknown>;
}

export class SetDeliveryModesDto {
  @ApiProperty({
    description: 'Delivery modes configuration',
    type: [DeliveryModeDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DeliveryModeDto)
  modes: DeliveryModeDto[];
}

