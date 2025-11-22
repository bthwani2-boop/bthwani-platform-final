import { IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum PayrollExportFormat {
  CSV = 'csv',
  EXCEL = 'excel',
  PDF = 'pdf',
}

export class ExportPayrollDto {
  @ApiProperty({ description: 'Export format', enum: PayrollExportFormat })
  @IsEnum(PayrollExportFormat)
  format!: PayrollExportFormat;
}

