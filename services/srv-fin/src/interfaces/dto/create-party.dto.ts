import { IsEnum, IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PartyType } from '../../../domain';

export class CreatePartyDto {
  @ApiProperty({ description: 'Party type', enum: PartyType })
  @IsEnum(PartyType)
  type!: PartyType;

  @ApiProperty({ description: 'Party name' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Party name in Arabic', required: false })
  @IsOptional()
  @IsString()
  name_ar?: string;

  @ApiProperty({ description: 'External reference', required: false })
  @IsOptional()
  @IsString()
  external_ref?: string;

  @ApiProperty({ description: 'Default ledger account ID', required: false })
  @IsOptional()
  @IsString()
  default_ledger_account_id?: string;

  @ApiProperty({ description: 'Contact information', required: false })
  @IsOptional()
  @IsObject()
  contact_info?: {
    email?: string;
    phone?: string;
    address?: string;
  };

  @ApiProperty({ description: 'Bank details', required: false })
  @IsOptional()
  @IsObject()
  bank_details?: {
    bank_name?: string;
    account_number?: string;
    iban?: string;
    swift?: string;
  };
}

