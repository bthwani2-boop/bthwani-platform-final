import { IsString, IsDateString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { LeaveType } from '../../../domain';

export class CreateLeaveRequestDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  employee_id!: string;

  @ApiProperty({ description: 'Leave type', enum: LeaveType, enumName: 'LeaveType' })
  @IsEnum(LeaveType)
  leave_type!: LeaveType;

  @ApiProperty({ description: 'Start date', format: 'date' })
  @IsDateString()
  start_date!: string;

  @ApiProperty({ description: 'End date', format: 'date' })
  @IsDateString()
  end_date!: string;

  @ApiProperty({ description: 'Reason', required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}
