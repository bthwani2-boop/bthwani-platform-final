import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AcceptTripDto {
  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}

