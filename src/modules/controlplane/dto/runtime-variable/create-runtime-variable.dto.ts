import { IsString, IsOptional, IsEnum, IsDateString, IsNumber, Min, Max } from 'class-validator';
import { ScopeLevel, SensitivityLevel, OwnerRole } from '../../../domain';

export class CreateRuntimeVariableDto {
  @IsString()
  varKey!: string;

  @IsOptional()
  @IsEnum(ScopeLevel)
  scope?: ScopeLevel = ScopeLevel.GLOBAL;

  @IsString()
  defaultValue!: string;

  @IsString()
  serviceRef!: string;

  @IsString()
  description!: string;

  @IsEnum(SensitivityLevel)
  sensitivity!: SensitivityLevel;

  @IsEnum(OwnerRole)
  ownerRole!: OwnerRole;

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
}
