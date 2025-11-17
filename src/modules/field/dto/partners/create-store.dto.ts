import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  Max,
  Length,
  IsEmail,
  Matches,
  IsObject,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStoreDto {
  @ApiProperty({
    description: 'Store name',
    example: 'متجر الأمل - فرع الزبيري',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 200)
  name: string;

  @ApiProperty({
    description: 'Store full address',
    example: 'شارع الزبيري، صنعاء',
  })
  @IsString()
  @IsNotEmpty()
  @Length(10, 500)
  address: string;

  @ApiProperty({
    description: 'Latitude',
    example: 15.3694,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({
    description: 'Longitude',
    example: 44.1910,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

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

