import { IsOptional, IsString, IsBoolean, IsNumber, IsArray, Min, Max } from 'class-validator';

export class UpdateFeatureFlagDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  rolloutPercentage?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetUsers?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetEnvironments?: string[];

  @IsOptional()
  conditions?: Record<string, any>;

  @IsOptional()
  @IsString()
  reason?: string;
}
