import { IsString, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignShiftDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  employee_id!: string;

  @ApiProperty({ description: 'Assignment date', format: 'date' })
  @IsDateString()
  date!: string;
}

