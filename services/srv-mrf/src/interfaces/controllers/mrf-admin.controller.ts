import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Headers,
} from '@nestjs/common';
import { ClaimService } from '../../application/services/claim.service';
import { ReportCommandService } from '../../application/services/report-command.service';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { ClaimRepository } from '../../infrastructure/repositories/claim.repository';
import { ClaimStatus } from '../../infrastructure/entities/claim.entity';
import { ReportStatus } from '../../infrastructure/entities/report.entity';
import { IdParamDto } from '../dto/common/id-param.dto';
import { ListReportsDto } from '../dto/reports/list-reports.dto';
import { UpdateReportStatusDto } from '../dto/reports/update-report-status.dto';
import { RejectClaimDto } from '../dto/claims/reject-claim.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { RolesGuard } from '../../../core/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles.decorator';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';
import { StepUpGuard } from '../../../core/guards/step-up.guard';
import { RequiresStepUp } from '../../../core/guards/step-up.guard';

@Controller('api/mrf/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class MrfAdminController {
  constructor(
    private readonly claimService: ClaimService,
    private readonly reportCommandService: ReportCommandService,
    private readonly reportRepository: ReportRepository,
    private readonly claimRepository: ClaimRepository,
  ) {}

  @Get('reports')
  async listAllReports(@Query() query: ListReportsDto): Promise<unknown> {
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

    // Admin can list all reports
    const reports = await this.reportRepository.findByUser(undefined, options);
    return { reports };
  }

  @Get('reports/:id')
  async getReportDetails(@Param() params: IdParamDto): Promise<unknown> {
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

  @Post('reports/:id/status')
  @UseGuards(IdempotencyGuard, StepUpGuard)
  @RequiresStepUp()
  @HttpCode(HttpStatus.OK)
  async updateReportStatus(
    @Param() params: IdParamDto,
    @Body() updateDto: UpdateReportStatusDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    // Admin can update any report status
    return this.reportCommandService.updateReportStatus(
      params.id,
      user.sub,
      updateDto.status,
      idempotencyKey,
    );
  }

  @Get('claims')
  async listAllClaims(@Query('status') status?: ClaimStatus): Promise<unknown> {
    // Admin can list all claims
    const claims = await this.claimRepository.find({ status, limit: 100 });
    return { claims };
  }

  @Get('claims/:id')
  async getClaimDetails(@Param() params: IdParamDto): Promise<unknown> {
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

  @Post('claims/:id/approve')
  @UseGuards(IdempotencyGuard, StepUpGuard)
  @RequiresStepUp()
  @HttpCode(HttpStatus.OK)
  async approveClaim(
    @Param() params: IdParamDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.claimService.updateClaimStatus(params.id, ClaimStatus.APPROVED, user.sub);
  }

  @Post('claims/:id/reject')
  @UseGuards(IdempotencyGuard, StepUpGuard)
  @RequiresStepUp()
  @HttpCode(HttpStatus.OK)
  async rejectClaim(
    @Param() params: IdParamDto,
    @Body() rejectDto: RejectClaimDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.claimService.updateClaimStatus(
      params.id,
      ClaimStatus.REJECTED,
      user.sub,
      rejectDto.reason,
    );
  }
}
