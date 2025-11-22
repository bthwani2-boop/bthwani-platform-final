import { IsString, IsDateString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CalculatePayrollDto {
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
