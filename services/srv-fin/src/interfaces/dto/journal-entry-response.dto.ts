import { ApiProperty } from '@nestjs/swagger';

export class JournalLineResponse {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  account_id!: string;

  @ApiProperty()
  debit!: number;

  @ApiProperty()
  credit!: number;

  @ApiProperty({ required: false })
  description?: string;
}

export class JournalEntryResponse {
  @ApiProperty()
  id!: string;

  @ApiProperty({ format: 'date' })
  entry_date!: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty({ required: false })
  source?: string;

  @ApiProperty({ enum: ['draft', 'posted', 'reversed'] })
  status!: string;

  @ApiProperty({ type: [JournalLineResponse] })
  lines!: JournalLineResponse[];

  @ApiProperty()
  created_at!: string;

  @ApiProperty()
  updated_at!: string;
}

