import { ApiProperty } from '@nestjs/swagger';

export class PartyResponse {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  party_code!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  party_type!: string;

  @ApiProperty({ required: false })
  contact_info?: Record<string, unknown>;

  @ApiProperty()
  created_at!: string;

  @ApiProperty()
  updated_at!: string;
}

