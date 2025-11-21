import { IsString, IsDateString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateHolidayDto {
  @ApiProperty({ description: 'Holiday name' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Holiday date', format: 'date' })
  @IsDateString()
  date!: string;

  @ApiProperty({ description: 'Is recurring', required: false, default: false })
  @IsOptional()
  @IsBoolean()
  is_recurring?: boolean;
}

