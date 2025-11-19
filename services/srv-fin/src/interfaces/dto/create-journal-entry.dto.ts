import {
  IsEnum,
  IsString,
  IsDateString,
  IsArray,
  IsOptional,
  ValidateNested,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { JournalEntrySource } from '../../../domain';

export class JournalLineDto {
  @ApiProperty({ description: 'Ledger account ID' })
  @IsString()
  ledger_account_id!: string;

  @ApiProperty({ description: 'Debit amount (in YER fils)' })
  @IsNumber()
  @Min(0)
  debit!: number;

  @ApiProperty({ description: 'Credit amount (in YER fils)' })
  @IsNumber()
  @Min(0)
  credit!: number;

  @ApiProperty({ description: 'Line description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Dimension tags', required: false })
  @IsOptional()
  dimension_tags?: Record<string, string>;
}

export class CreateJournalEntryDto {
  @ApiProperty({ description: 'Entry date' })
  @IsDateString()
  date!: string;

  @ApiProperty({ description: 'Entry source', enum: JournalEntrySource })
  @IsEnum(JournalEntrySource)
  source!: JournalEntrySource;

  @ApiProperty({ description: 'Source reference', required: false })
  @IsOptional()
  @IsString()
  source_ref?: string;

  @ApiProperty({ description: 'Entry description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Journal lines', type: [JournalLineDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JournalLineDto)
  lines!: JournalLineDto[];
}
