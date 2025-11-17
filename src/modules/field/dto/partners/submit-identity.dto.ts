import {
  IsString,
  IsNotEmpty,
  IsOptional,
  Length,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SubmitIdentityDto {
  @ApiProperty({
    description: 'Legal business name',
    example: 'شركة التجارة العامة المحدودة',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 200)
  legal_name: string;

  @ApiProperty({
    description: 'Commercial Registration Number (CRN)',
    example: '123456789',
  })
  @IsString()
  @IsNotEmpty()
  @Length(5, 50)
  crn: string;

  @ApiPropertyOptional({
    description: 'Tax ID number',
    example: 'TAX-123456',
  })
  @IsOptional()
  @IsString()
  @Length(5, 50)
  tax_id?: string;

  @ApiProperty({
    description: 'Owner full name',
    example: 'أحمد محمد علي',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  owner_name: string;

  @ApiProperty({
    description: 'Owner ID number (National ID)',
    example: '123456789',
  })
  @IsString()
  @IsNotEmpty()
  @Length(5, 50)
  owner_id: string;
}

