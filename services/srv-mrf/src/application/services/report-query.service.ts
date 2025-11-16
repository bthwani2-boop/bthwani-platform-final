import { Injectable, NotFoundException } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { ReportEntity, ReportType, ReportStatus } from '../../infrastructure/entities/report.entity';
import { ListReportsDto } from '../../interfaces/dto/reports/list-reports.dto';

@Injectable()
export class ReportQueryService {
  constructor(
    private readonly reportRepository: ReportRepository,
    private readonly matchRepository: MatchRepository,
    private readonly logger: LoggerService,
  ) {}

  async getReport(reportId: string, userId: string): Promise<ReportEntity> {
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

    // Verify user owns the report or has admin access
    if (report.user_id !== userId) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/report_not_found',
        title: 'Report Not Found',
        status: 404,
        code: 'MRF-404-REPORT-NOT-FOUND',
      });
    }

    return report;
  }

  async listReports(userId: string, query: ListReportsDto): Promise<ReportEntity[]> {
    const options: {
      type?: ReportType;
      status?: ReportStatus;
      cursor?: string;
      limit?: number;
    } = {};
    if (query.type) options.type = query.type;
    if (query.status) options.status = query.status;
    if (query.cursor) options.cursor = query.cursor;
    if (query.limit) options.limit = query.limit;
    return this.reportRepository.findByUser(userId, options);
  }

  async getMatchesForReport(reportId: string, userId: string): Promise<unknown> {
    const report = await this.getReport(reportId, userId);

    const matches =
      report.type === ReportType.LOST
        ? await this.matchRepository.findByLostReport(reportId)
        : await this.matchRepository.findByFoundReport(reportId);

    return { matches };
  }
}

