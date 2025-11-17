import {
  IsBoolean,
  IsOptional,
  IsEnum,
  IsString,
  MaxLength,
  IsObject,
  ValidateNested,
  ValidateIf,
  IsNumber,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BloodType, RhFactor } from '../entities/esf-request.entity';

class LocationDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(-90)
  @Max(90)
  lat!: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(-180)
  @Max(180)
  lon!: number;
}

export class UpdateAvailabilityDto {
  @IsBoolean()
  @IsOptional()
  is_available?: boolean;

  @IsEnum(BloodType)
  @IsOptional()
  @ValidateIf((o) => o.is_available === true)
  abo_type?: BloodType;

  @IsEnum(RhFactor)
  @IsOptional()
  @ValidateIf((o) => o.is_available === true)
  rh_factor?: RhFactor;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  city?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  district?: string;

  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  location?: LocationDto;
}
