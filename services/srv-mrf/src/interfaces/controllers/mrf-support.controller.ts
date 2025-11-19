import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { ClaimRepository } from '../../infrastructure/repositories/claim.repository';
import { IdParamDto } from '../dto/common/id-param.dto';
import { ListReportsDto } from '../dto/reports/list-reports.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { RolesGuard } from '../../../core/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles.decorator';
import { ReportStatus } from '../../infrastructure/entities/report.entity';
import { MatchStatus } from '../../infrastructure/entities/match.entity';
import { ClaimStatus } from '../../infrastructure/entities/claim.entity';

@Controller('api/mrf/support')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('support')
export class MrfSupportController {
  constructor(
    private readonly reportRepository: ReportRepository,
    private readonly matchRepository: MatchRepository,
    private readonly claimRepository: ClaimRepository,
  ) {}

  @Get('reports')
  async listReports(@Query() query: ListReportsDto): Promise<unknown> {
    const options: {
      type?: string;
      status?: ReportStatus;
      cursor?: string;
      limit?: number;
    } = {};
    if (query.type) options.type = query.type;
    if (query.status) options.status = query.status;
    if (query.cursor) options.cursor = query.cursor;
    if (query.limit) options.limit = query.limit;

    // Support can list all reports
    const reports = await this.reportRepository.findByUser(undefined, options);
    return { reports };
  }

  @Get('reports/:id')
  async getReport(@Param() params: IdParamDto): Promise<unknown> {
    const report = await this.reportRepository.findOne(params.id);
    if (!report) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/report_not_found',
        title: 'Report Not Found',
        status: 404,
        code: 'MRF-404-REPORT-NOT-FOUND',
        detail: `Report ${params.id} not found`,
      });
    }
    return report;
  }

  @Get('matches/:id')
  async getMatch(@Param() params: IdParamDto): Promise<unknown> {
    const match = await this.matchRepository.findOne(params.id);
    if (!match) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/match_not_found',
        title: 'Match Not Found',
        status: 404,
        code: 'MRF-404-MATCH-NOT-FOUND',
        detail: `Match ${params.id} not found`,
      });
    }
    return match;
  }

  @Get('claims/:id')
  async getClaim(@Param() params: IdParamDto): Promise<unknown> {
    const claim = await this.claimRepository.findOne(params.id);
    if (!claim) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/claim_not_found',
        title: 'Claim Not Found',
        status: 404,
        code: 'MRF-404-CLAIM-NOT-FOUND',
        detail: `Claim ${params.id} not found`,
      });
    }
    return claim;
  }
}
