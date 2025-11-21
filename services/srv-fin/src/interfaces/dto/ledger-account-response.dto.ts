import { ApiProperty } from '@nestjs/swagger';

export class LedgerAccountResponse {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  account_code!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  account_type!: string;

  @ApiProperty({ required: false })
  parent_id?: string;

  @ApiProperty({ required: false })
  balance?: number;

  @ApiProperty()
  created_at!: string;

  @ApiProperty()
  updated_at!: string;
}

export class LedgerAccountTreeResponse {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  account_code!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty({ type: [LedgerAccountTreeResponse], required: false })
  children?: LedgerAccountTreeResponse[];
}

