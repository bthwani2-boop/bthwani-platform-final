import { IsNotEmpty, IsString, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MoneyValueDto } from '../common/money-value.dto';

export enum PaymentMethod {
  CASH = 'cash',
  WALLET = 'wallet',
}

export class ConfirmPaymentDto {
  @ApiProperty({ description: 'Payment method', enum: PaymentMethod, example: 'cash' })
  @IsEnum(PaymentMethod)
  @IsNotEmpty()
  payment_method!: PaymentMethod;

  @ApiProperty({ description: 'Amount received (optional)', required: false, type: MoneyValueDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => MoneyValueDto)
  amount_received?: MoneyValueDto;

  @ApiProperty({ description: 'Optional notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
