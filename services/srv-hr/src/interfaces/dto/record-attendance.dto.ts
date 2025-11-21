import { IsString, IsDateString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AttendanceSource } from '../../../domain';

export class RecordAttendanceDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  employee_id!: string;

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

  @ApiProperty({ description: 'Attendance source', enum: AttendanceSource, enumName: 'AttendanceSource', required: false })
  @IsOptional()
  @IsEnum(AttendanceSource)
  source?: AttendanceSource;
}
