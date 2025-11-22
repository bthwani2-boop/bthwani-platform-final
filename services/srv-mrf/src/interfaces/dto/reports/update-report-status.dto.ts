import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ReportStatus } from '../../../infrastructure/entities/report.entity';

export class UpdateReportStatusDto {
  @ApiProperty({
    description: 'New report status',
    enum: ReportStatus,
    example: 'closed',
  })
  @IsEnum(ReportStatus)
  @IsNotEmpty()
  status!: ReportStatus;
}

