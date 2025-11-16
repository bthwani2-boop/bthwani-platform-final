import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PublishListingDto {
  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}

