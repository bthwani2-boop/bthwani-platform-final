import { IsInt, Min, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MoneyValueDto {
  @ApiProperty({
    description: 'Amount in minor units (e.g. fils)',
    example: 50000,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  amount!: number;

  @ApiProperty({
    description: 'ISO-4217 currency code (YER by default)',
    default: 'YER',
    example: 'YER',
    minLength: 3,
    maxLength: 3,
  })
  @IsString()
  @Length(3, 3)
  currency!: string;
}
