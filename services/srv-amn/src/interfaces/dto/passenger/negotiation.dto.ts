import { IsNumber, Min, Max, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StartNegotiationDto {
  @ApiProperty({
    description: 'Offer ID to negotiate',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  offer_id!: string;

  @ApiProperty({
    description: 'Proposed fare in YER',
    example: 800,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  proposed_fare_yer!: number;

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}

export class ProposeNextRoundDto {
  @ApiProperty({
    description: 'Proposed fare in YER',
    example: 850,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  proposed_fare_yer!: number;
}

export class RespondToNegotiationDto {
  @ApiProperty({
    description: 'Response to negotiation proposal',
    enum: ['accepted', 'rejected'],
  })
  @IsString()
  @IsNotEmpty()
  response!: 'accepted' | 'rejected';

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}
