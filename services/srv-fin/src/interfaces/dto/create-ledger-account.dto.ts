import { IsEnum, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLedgerAccountDto {
  @ApiProperty({ description: 'Account code' })
  @IsString()
  account_code!: string;

  @ApiProperty({ description: 'Account name' })
  @IsString()
  name!: string;

  @ApiProperty({
    description: 'Account type',
    enum: ['asset', 'liability', 'equity', 'revenue', 'expense'],
  })
  @IsEnum(['asset', 'liability', 'equity', 'revenue', 'expense'])
  account_type!: string;

  @ApiProperty({ description: 'Parent account ID', required: false })
  @IsOptional()
  @IsString()
  parent_id?: string;
}
