import { IsString, IsDateString, IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EmploymentType } from '../../../domain';

export class CreateContractDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  employee_id!: string;

  @ApiProperty({ description: 'Start date', format: 'date' })
  @IsDateString()
  start_date!: string;

  @ApiProperty({ description: 'End date', format: 'date', required: false })
  @IsOptional()
  @IsDateString()
  end_date?: string;

  @ApiProperty({ description: 'Employment type', enum: EmploymentType })
  @IsEnum(EmploymentType)
  employment_type!: EmploymentType;

  @ApiProperty({ description: 'Base salary' })
  @IsNumber()
  @Min(0)
  base_salary!: number;

  @ApiProperty({ description: 'Currency', required: false, default: 'YER' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ description: 'Payroll cycle', required: false, default: 'monthly' })
  @IsOptional()
  @IsString()
  payroll_cycle?: string;
}

