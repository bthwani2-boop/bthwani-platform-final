import { IsInt, Min, IsString, MaxLength, IsOptional, IsObject, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PaymentIntentCreateDto {
  @ApiProperty({
    description: 'Order reference (DSH/ARB/AMN order ID)',
    example: 'DSH_order_123',
    maxLength: 64,
  })
  @IsString()
  @MaxLength(64)
  order_reference!: string;

  @ApiProperty({
    description: 'Amount in smallest currency unit (YER minor units)',
    example: 10000,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  amount!: number;

  @ApiProperty({
    description: 'Currency code (ISO-4217)',
    example: 'YER',
    default: 'YER',
    minLength: 3,
    maxLength: 3,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @ApiProperty({
    description: 'Customer ID (user identifier)',
    example: 'user_123',
    maxLength: 64,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  customer_id?: string;

  @ApiProperty({
    description: 'Provider code (e.g., kuraimi_epay)',
    example: 'kuraimi_epay',
    required: false,
  })
  @IsOptional()
  @IsString()
  provider_code?: string;

  @ApiProperty({
    description: 'Additional metadata for integration',
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

