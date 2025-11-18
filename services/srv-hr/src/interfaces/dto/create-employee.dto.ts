import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EmployeeStatus } from '../../../domain';

export class CreateEmployeeDto {
  @ApiProperty({ description: 'Employee code' })
  @IsString()
  emp_code!: string;

  @ApiProperty({ description: 'Full name' })
  @IsString()
  full_name!: string;

  @ApiProperty({ description: 'Full name in Arabic', required: false })
  @IsOptional()
  @IsString()
  full_name_ar?: string;

  @ApiProperty({ description: 'Role' })
  @IsString()
  role!: string;

  @ApiProperty({ description: 'Department', required: false })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiProperty({ description: 'Status', enum: EmployeeStatus, required: false, default: 'active' })
  @IsOptional()
  @IsEnum(EmployeeStatus)
  status?: EmployeeStatus;

  @ApiProperty({ description: 'Party ID (for financial integration)', required: false })
  @IsOptional()
  @IsString()
  party_id?: string;

  @ApiProperty({ description: 'Contact information', required: false })
  @IsOptional()
  @IsObject()
  contact_info?: {
    email?: string;
    phone?: string;
    address?: string;
  };
}

