import { IsInt, Min, Max, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RateTripDto {
  @ApiProperty({ description: 'Rating (1-5)', minimum: 1, maximum: 5, example: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @ApiProperty({ description: 'Optional review comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}

