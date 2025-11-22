import { IsString, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AdjustAttendanceDto {
  @ApiProperty({ description: 'Attendance date', format: 'date' })
  @IsDateString()
  date!: string;

  @ApiProperty({ description: 'Check-in time', format: 'date-time', required: true })
  @IsDateString()
  check_in!: string;

  @ApiProperty({ description: 'Check-out time', format: 'date-time', required: false })
  @IsOptional()
  @IsDateString()
  check_out?: string;

  @ApiProperty({ description: 'Adjustment reason', required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}

