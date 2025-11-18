import { IsString, IsDateString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { LeaveType } from '../../../domain';

export class CreateLeaveRequestDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  employee_id!: string;

  @ApiProperty({ description: 'Leave type', enum: LeaveType })
  @IsEnum(LeaveType)
  type!: LeaveType;

  @ApiProperty({ description: 'Start date' })
  @IsDateString()
  start_date!: string;

  @ApiProperty({ description: 'End date' })
  @IsDateString()
  end_date!: string;

  @ApiProperty({ description: 'Notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

