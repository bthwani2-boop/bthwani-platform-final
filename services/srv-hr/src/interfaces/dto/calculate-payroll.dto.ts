import { IsString, IsDateString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CalculatePayrollDto {
  @ApiProperty({ description: 'Payroll cycle (e.g., 2025-01 or H1-2025-01)' })
  @IsString()
  cycle!: string;

  @ApiProperty({ description: 'Period start date' })
  @IsDateString()
  period_start!: string;

  @ApiProperty({ description: 'Period end date' })
  @IsDateString()
  period_end!: string;

  @ApiProperty({
    description: 'Employee IDs (optional, all active if not provided)',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employee_ids?: string[];
}
