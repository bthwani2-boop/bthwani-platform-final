import { IsString, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum PayrollStatus {
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export class PayrollStatusWebhookDto {
  @ApiProperty({ description: 'Payroll run ID' })
  @IsString()
  run_id!: string;

  @ApiProperty({ description: 'Status', enum: PayrollStatus })
  @IsEnum(PayrollStatus)
  status!: PayrollStatus;

  @ApiProperty({ description: 'Status message', required: false })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiProperty({ description: 'Timestamp', format: 'date-time', required: false })
  @IsOptional()
  @IsDateString()
  timestamp?: string;
}

