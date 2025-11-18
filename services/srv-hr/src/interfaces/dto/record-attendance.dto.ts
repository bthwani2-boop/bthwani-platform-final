import { IsString, IsDateString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AttendanceSource } from '../../../domain';

export class RecordAttendanceDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  employee_id!: string;

  @ApiProperty({ description: 'Attendance date' })
  @IsDateString()
  date!: string;

  @ApiProperty({ description: 'Check-in time (HH:mm)', required: false })
  @IsOptional()
  @IsString()
  check_in?: string;

  @ApiProperty({ description: 'Check-out time (HH:mm)', required: false })
  @IsOptional()
  @IsString()
  check_out?: string;

  @ApiProperty({ description: 'Attendance source', enum: AttendanceSource, required: false })
  @IsOptional()
  @IsEnum(AttendanceSource)
  source?: AttendanceSource;

  @ApiProperty({ description: 'Notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

