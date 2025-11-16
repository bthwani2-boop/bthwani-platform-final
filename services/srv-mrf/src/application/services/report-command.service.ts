import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { MatchingService } from './matching.service';
import { ReportEntity, ReportType, ReportStatus } from '../../infrastructure/entities/report.entity';
import { CreateReportDto } from '../../interfaces/dto/reports/create-report.dto';

@Injectable()
export class ReportCommandService {
  constructor(
    private readonly reportRepository: ReportRepository,
    private readonly matchingService: MatchingService,
    private readonly logger: LoggerService,
  ) {}

  async createReport(userId: string, createDto: CreateReportDto): Promise<ReportEntity> {
    // Check idempotency
    const existing = await this.reportRepository.findByIdempotencyKey(createDto.idempotency_key);
    if (existing) {
      return existing;
    }

    // Create report
    const report = new ReportEntity();
    report.user_id = userId;
    report.type = createDto.type;
    report.item_description = createDto.item_description;
    if (createDto.detailed_description) {
      report.detailed_description = createDto.detailed_description;
    }
    if (createDto.item_images) {
      report.item_images = createDto.item_images;
    }
    if (createDto.location) {
      report.location = createDto.location;
    }
    if (createDto.contact_phone) {
      report.contact_phone = createDto.contact_phone;
    }
    report.idempotency_key = createDto.idempotency_key;
    report.status = ReportStatus.PENDING;

    if (createDto.lost_or_found_date) {
      report.lost_or_found_date = new Date(createDto.lost_or_found_date);
    }

    // Set expiration (90 days)
    report.expired_at = new Date();
    report.expired_at.setDate(report.expired_at.getDate() + 90);

    const savedReport = await this.reportRepository.create(report);

    // Find matches asynchronously
    this.matchingService.findMatches(savedReport.id).catch((error) => {
      this.logger.error('Error finding matches', error);
    });

    this.logger.log('Report created', {
      reportId: savedReport.id,
      userId,
      type: createDto.type,
    });

    return savedReport;
  }

  async updateReportStatus(
    reportId: string,
    userId: string,
    status: ReportStatus,
  ): Promise<ReportEntity> {
    const report = await this.reportRepository.findOne(reportId);
    if (!report) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/report_not_found',
        title: 'Report Not Found',
        status: 404,
        code: 'MRF-404-REPORT-NOT-FOUND',
        detail: `Report ${reportId} not found`,
      });
    }

    // Verify user owns the report
    if (report.user_id !== userId) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/report_not_found',
        title: 'Report Not Found',
        status: 404,
        code: 'MRF-404-REPORT-NOT-FOUND',
      });
    }

    report.status = status;
    if (status === ReportStatus.MATCHED) {
      report.matched_at = new Date();
    } else if (status === ReportStatus.RECOVERED) {
      report.recovered_at = new Date();
    } else if (status === ReportStatus.CLOSED) {
      report.expired_at = new Date();
    }

    await this.reportRepository.update(report);

    this.logger.log('Report status updated', {
      reportId,
      userId,
      status,
    });

    return report;
  }
}

