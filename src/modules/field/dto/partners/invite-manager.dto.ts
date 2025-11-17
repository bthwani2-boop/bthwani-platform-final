import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  Length,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InviteManagerDto {
  @ApiProperty({
    description: 'Manager email address',
    example: 'manager@partner.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Manager full name',
    example: 'محمد أحمد',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  name: string;

  @ApiPropertyOptional({
    description: 'Manager role',
    example: 'manager',
    enum: ['manager', 'admin', 'operator'],
  })
  @IsOptional()
  @IsString()
  role?: string;
}

