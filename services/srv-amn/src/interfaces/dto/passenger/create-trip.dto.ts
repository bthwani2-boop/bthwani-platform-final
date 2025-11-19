import {
  IsUUID,
  IsNotEmpty,
  IsString,
  IsOptional,
  ValidateNested,
  IsBoolean,
  IsArray,
  IsNumber,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class FamilyMemberDto {
  @ApiProperty({ description: 'User ID of family member' })
  @IsString()
  @IsNotEmpty()
  user_id!: string;

  @ApiProperty({ description: 'Age of family member', required: false })
  @IsOptional()
  @IsNumber()
  age?: number;

  @ApiProperty({
    description: 'Gender of family member',
    enum: ['male', 'female'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['male', 'female'])
  gender?: 'male' | 'female';
}

export class TripPreferencesDto {
  @ApiProperty({ description: 'Family mode enabled (families only)', required: false })
  @IsOptional()
  @IsBoolean()
  family_mode?: boolean;

  @ApiProperty({ description: 'Mahram required for trip', required: false })
  @IsOptional()
  @IsBoolean()
  mahram_required?: boolean;

  @ApiProperty({ description: 'Family members list', type: [FamilyMemberDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FamilyMemberDto)
  family_members?: FamilyMemberDto[];
}

export class CreateTripDto {
  @ApiProperty({
    description: 'Quote ID to create trip from',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  quote_id!: string;

  @ApiProperty({ description: 'Payment method', enum: ['wallet', 'cash'] })
  @IsString()
  @IsNotEmpty()
  @IsEnum(['wallet', 'cash'])
  payment_method!: 'wallet' | 'cash';

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;

  @ApiProperty({ description: 'Notes for captain', required: false })
  @IsOptional()
  @IsString()
  notes_for_captain?: string;

  @ApiProperty({
    description: 'Trip preferences (family mode, mahram)',
    type: TripPreferencesDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TripPreferencesDto)
  preferences?: TripPreferencesDto;
}
