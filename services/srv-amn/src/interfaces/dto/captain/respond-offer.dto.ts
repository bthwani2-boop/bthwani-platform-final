import { IsEnum, IsNotEmpty, IsString, IsOptional, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MoneyValueDto } from '../common/money-value.dto';

export enum OfferAction {
  ACCEPT = 'accept',
  REJECT = 'reject',
  COUNTER = 'counter',
}

export class CounterPricingDto {
  @ApiProperty({ description: 'Total fare', type: MoneyValueDto })
  @ValidateNested()
  @Type(() => MoneyValueDto)
  @IsNotEmpty()
  total!: MoneyValueDto;

  @ApiProperty({ description: 'Base fare', type: MoneyValueDto })
  @ValidateNested()
  @Type(() => MoneyValueDto)
  @IsNotEmpty()
  base_fare!: MoneyValueDto;
}

export class CaptainRespondOfferDto {
  @ApiProperty({ description: 'Action to take', enum: OfferAction, example: 'accept' })
  @IsEnum(OfferAction)
  @IsNotEmpty()
  action!: OfferAction;

  @ApiProperty({ description: 'Counter pricing (if action is counter)', required: false, type: CounterPricingDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CounterPricingDto)
  counter_pricing?: CounterPricingDto;

  @ApiProperty({ description: 'Optional notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
