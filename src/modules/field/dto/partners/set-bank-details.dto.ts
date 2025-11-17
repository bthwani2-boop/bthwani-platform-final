import {
  IsString,
  IsNotEmpty,
  IsOptional,
  Length,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SetBankDetailsDto {
  @ApiProperty({
    description: 'Bank name',
    example: 'بنك اليمن والكويت',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  bank_name: string;

  @ApiProperty({
    description: 'Account number',
    example: '1234567890123456',
  })
  @IsString()
  @IsNotEmpty()
  @Length(10, 30)
  account_number: string;

  @ApiPropertyOptional({
    description: 'IBAN (International Bank Account Number)',
    example: 'YE123456789012345678901234',
  })
  @IsOptional()
  @IsString()
  @Length(15, 34)
  iban?: string;

  @ApiProperty({
    description: 'Account holder name (must match partner legal name)',
    example: 'شركة التجارة العامة المحدودة',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 200)
  account_holder_name: string;
}

