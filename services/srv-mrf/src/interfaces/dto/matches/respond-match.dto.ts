import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MatchStatus } from '../../../infrastructure/entities/match.entity';

export class RespondMatchDto {
  @ApiProperty({ description: 'Response to match', enum: MatchStatus, example: 'accepted' })
  @IsEnum(MatchStatus)
  @IsNotEmpty()
  response!: MatchStatus;

  @ApiProperty({ description: 'Idempotency key for request deduplication', required: true })
  @IsString()
  @IsNotEmpty()
  idempotency_key!: string;
}

