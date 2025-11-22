import { IsEnum, IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePartyDto {
  @ApiProperty({ description: 'Party code' })
  @IsString()
  party_code!: string;

  @ApiProperty({ description: 'Party name' })
  @IsString()
  name!: string;

  @ApiProperty({
    description: 'Party type',
    enum: ['vendor', 'captain', 'employee', 'bank', 'provider'],
  })
  @IsEnum(['vendor', 'captain', 'employee', 'bank', 'provider'])
  party_type!: string;

  @ApiProperty({ description: 'Contact information', required: false })
  @IsOptional()
  @IsObject()
  contact_info?: Record<string, unknown>;
}
