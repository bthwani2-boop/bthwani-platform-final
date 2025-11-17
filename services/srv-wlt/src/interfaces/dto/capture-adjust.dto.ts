import { IsInt, IsString, IsEnum, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum CaptureAdjustReasonCode {
  SUBSTITUTION = 'substitution',
  PARTIAL_OUT_OF_STOCK = 'partial_out_of_stock',
  CUSTOMER_RETURN = 'customer_return',
  MANUAL_ADJUSTMENT = 'manual_adjustment',
}

export class CaptureAdjustDto {
  @ApiProperty({
    description: 'Delta amount to apply to capture (can be negative)',
    example: -1000,
  })
  @IsInt()
  delta_amount!: number;

  @ApiProperty({
    description: 'Reason code for adjustment',
    enum: CaptureAdjustReasonCode,
  })
  @IsEnum(CaptureAdjustReasonCode)
  reason_code!: CaptureAdjustReasonCode;

  @ApiProperty({
    description: 'Optional notes from consuming service (e.g., DSH)',
    maxLength: 256,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  notes?: string;
}

