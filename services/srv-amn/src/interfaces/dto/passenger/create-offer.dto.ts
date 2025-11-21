import { IsNotEmpty, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MoneyValueDto } from '../common/money-value.dto';

export class OfferPricingDto {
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

export class CreateOfferDto {
  @ApiProperty({ description: 'Pricing for the offer', type: OfferPricingDto })
  @ValidateNested()
  @Type(() => OfferPricingDto)
  @IsNotEmpty()
  pricing!: OfferPricingDto;

  @ApiProperty({ description: 'Optional notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
