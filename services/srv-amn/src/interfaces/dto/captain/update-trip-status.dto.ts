import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum TripStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  ARRIVED = 'ARRIVED',
  STARTED = 'STARTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  SOS = 'SOS',
}

export class UpdateTripStatusDto {
  @ApiProperty({ description: 'New trip status', enum: TripStatus, example: 'ARRIVED' })
  @IsEnum(TripStatus)
  @IsNotEmpty()
  status!: TripStatus;

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}

