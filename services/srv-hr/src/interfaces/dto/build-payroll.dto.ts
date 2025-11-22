import { IsString, IsDateString, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BuildPayrollDto {
  @ApiProperty({ description: 'Payroll period', format: 'date' })
  @IsDateString()
  period!: string;

  @ApiProperty({
    description: 'Employee IDs (optional, all active if not provided)',
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employee_ids?: string[];
}

