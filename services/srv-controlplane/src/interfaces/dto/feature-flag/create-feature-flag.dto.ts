import { IsString, IsOptional, IsBoolean, IsNumber, IsArray, Min, Max } from 'class-validator';

export class CreateFeatureFlagDto {
  @IsString()
  flagKey!: string;

  @IsString()
  name!: string;

  @IsString()
  description!: string;

  @IsString()
  serviceRef!: string;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean = false;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  rolloutPercentage?: number = 0;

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
}
