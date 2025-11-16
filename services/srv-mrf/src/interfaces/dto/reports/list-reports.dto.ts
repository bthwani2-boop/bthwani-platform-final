import { IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ReportType, ReportStatus } from '../../../infrastructure/entities/report.entity';
import { CursorPaginationDto } from '../common/pagination.dto';

export class ListReportsDto extends CursorPaginationDto {
  @ApiProperty({ description: 'Filter by report type', enum: ReportType, required: false })
  @IsOptional()
  @IsEnum(ReportType)
  type?: ReportType;

  @ApiProperty({ description: 'Filter by report status', enum: ReportStatus, required: false })
  @IsOptional()
  @IsEnum(ReportStatus)
  status?: ReportStatus;
}

