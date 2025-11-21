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

export class JournalLineRequest {
  @ApiProperty({ description: 'Account ID' })
  @IsString()
  account_id!: string;

  @ApiProperty({ description: 'Debit amount' })
  @IsNumber()
  @Min(0)
  debit!: number;

  @ApiProperty({ description: 'Credit amount' })
  @IsNumber()
  @Min(0)
  credit!: number;

  @ApiProperty({ description: 'Line description', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateJournalEntryDto {
  @ApiProperty({ description: 'Entry date', format: 'date' })
  @IsDateString()
  entry_date!: string;

  @ApiProperty({ description: 'Entry description' })
  @IsString()
  description!: string;

  @ApiProperty({ description: 'Entry source', required: false })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiProperty({ description: 'Journal lines', type: [JournalLineRequest] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JournalLineRequest)
  lines!: JournalLineRequest[];
}
