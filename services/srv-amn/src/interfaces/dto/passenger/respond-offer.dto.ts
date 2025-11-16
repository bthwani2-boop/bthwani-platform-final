import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum OfferResponse {
  ACCEPT = 'accept',
  REJECT = 'reject',
}

export class RespondOfferDto {
  @ApiProperty({ description: 'Response to offer', enum: OfferResponse, example: 'accept' })
  @IsEnum(OfferResponse)
  @IsNotEmpty()
  response!: OfferResponse;

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}

