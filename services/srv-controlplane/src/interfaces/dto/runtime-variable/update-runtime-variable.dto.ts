import { IsOptional, IsString, IsEnum, IsDateString, IsNumber, Min, Max } from 'class-validator';
import { VariableStatus } from '../../../domain';

export class UpdateRuntimeVariableDto {
  @IsOptional()
  @IsString()
  currentValue?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(VariableStatus)
  status?: VariableStatus;

  @IsOptional()
  @IsDateString()
  effectiveAt?: string;

  @IsOptional()
  @IsDateString()
  sunsetAt?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(3650)
  ttlDays?: number;

  @IsOptional()
  @IsString()
  reason?: string;
}
