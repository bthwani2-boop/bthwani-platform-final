import { IsInt, Min, Max, IsOptional, IsString, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RateTripDto {
  @ApiProperty({ description: 'Rating (1-5)', minimum: 1, maximum: 5, example: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @ApiProperty({ description: 'Optional feedback text', required: false })
  @IsOptional()
  @IsString()
  feedback?: string;

  @ApiProperty({ description: 'Optional safety flags', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  safety_flags?: string[];
}
