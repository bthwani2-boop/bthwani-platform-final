import { IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PaymentIntentConfirmDto {
  @ApiProperty({
    description: 'Provider callback payload (original PSP response)',
    required: true,
  })
  @IsObject()
  provider_payload!: Record<string, unknown>;

  @ApiProperty({
    description: 'Reconciliation reference (if available)',
    required: false,
  })
  @IsOptional()
  @IsString()
  reconciliation_reference?: string;
}

