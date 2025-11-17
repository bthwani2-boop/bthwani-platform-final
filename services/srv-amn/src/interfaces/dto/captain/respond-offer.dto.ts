import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum CaptainOfferResponse {
  ACCEPT = 'accept',
  REJECT = 'reject',
}

export class CaptainRespondOfferDto {
  @ApiProperty({ description: 'Response to offer', enum: CaptainOfferResponse, example: 'accept' })
  @IsEnum(CaptainOfferResponse)
  @IsNotEmpty()
  response!: CaptainOfferResponse;

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}

