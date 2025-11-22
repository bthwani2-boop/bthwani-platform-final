import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum MatchResponse {
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
}

export class RespondMatchDto {
  @ApiProperty({
    description: 'Response to match',
    enum: MatchResponse,
    example: 'accepted',
  })
  @IsEnum(MatchResponse)
  @IsNotEmpty()
  response!: MatchResponse;

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}
