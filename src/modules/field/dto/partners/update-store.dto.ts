import {
  IsString,
  IsOptional,
  IsEmail,
  Matches,
  IsObject,
  Length,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateStoreDto {
  @ApiPropertyOptional({
    description: 'Store name',
    example: 'متجر الأمل - فرع الزبيري',
  })
  @IsOptional()
  @IsString()
  @Length(2, 200)
  name?: string;

  @ApiPropertyOptional({
    description: 'Store full address',
    example: 'شارع الزبيري، صنعاء',
  })
  @IsOptional()
  @IsString()
  @Length(10, 500)
  address?: string;

  @ApiPropertyOptional({
    description: 'Store phone number',
    example: '+967712345678',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\+967\d{9}$/, {
    message: 'Phone must be Yemeni format: +967XXXXXXXXX',
  })
  phone?: string;

  @ApiPropertyOptional({
    description: 'Store email',
    example: 'store@example.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Operating hours (day of week -> hours)',
    example: {
      monday: { open: '08:00', close: '22:00' },
      tuesday: { open: '08:00', close: '22:00' },
    },
  })
  @IsOptional()
  @IsObject()
  operating_hours?: Record<string, unknown>;
}

