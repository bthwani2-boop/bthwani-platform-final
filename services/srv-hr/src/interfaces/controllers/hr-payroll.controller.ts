import { Controller, Post, Get, Body, Param, Query, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { PayrollEngine } from '../../application/services/payroll-engine.service';
import { PayrollFinIntegrationService } from '../../application/services/payroll-fin-integration.service';
import { CalculatePayrollDto } from '../dto/calculate-payroll.dto';
import { BuildPayrollDto } from '../dto/build-payroll.dto';
import { ExportPayrollDto } from '../dto/export-payroll.dto';
import { QueuePayoutsDto } from '../dto/queue-payouts.dto';
import { CursorPaginationDto } from '../dto/common/pagination.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-HR')
@Controller('api/hr/payroll')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrPayrollController {
  constructor(
    private readonly payrollEngine: PayrollEngine,
    private readonly payrollFinIntegration: PayrollFinIntegrationService,
  ) {}

  @Post('build')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Build payroll', operationId: 'hr_payroll_build' })
  @ApiResponse({ status: 201, description: 'Payroll built successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async buildPayroll(
    @Body() dto: BuildPayrollDto,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    const periodDate = new Date(dto.period);
    const periodStart = new Date(periodDate.getFullYear(), periodDate.getMonth(), 1);
    const periodEnd = new Date(periodDate.getFullYear(), periodDate.getMonth() + 1, 0);

    const input: {
      cycle: string;
      periodStart: Date;
      periodEnd: Date;
      employeeIds?: string[];
      runBy: string;
    } = {
      cycle: `${periodDate.getFullYear()}-${String(periodDate.getMonth() + 1).padStart(2, '0')}`,
      periodStart,
      periodEnd,
      runBy: userId,
    };
    if (dto.employee_ids) {
      input.employeeIds = dto.employee_ids;
    }
    return this.payrollEngine.buildPayroll(input);
  }

  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Calculate payroll', operationId: 'hr_calculate_payroll' })
  @ApiResponse({ status: 200, description: 'Payroll calculated successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async calculatePayroll(
    @Body() dto: CalculatePayrollDto,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    const periodDate = new Date(dto.period);
    const periodStart = new Date(periodDate.getFullYear(), periodDate.getMonth(), 1);
    const periodEnd = new Date(periodDate.getFullYear(), periodDate.getMonth() + 1, 0);

    const input: {
      cycle: string;
      periodStart: Date;
      periodEnd: Date;
      employeeIds?: string[];
      runBy: string;
    } = {
      cycle: `${periodDate.getFullYear()}-${String(periodDate.getMonth() + 1).padStart(2, '0')}`,
      periodStart,
      periodEnd,
      runBy: userId,
    };
    if (dto.employee_ids) {
      input.employeeIds = dto.employee_ids;
    }
    return this.payrollEngine.calculatePayroll(input);
  }

  @Get('runs')
  @Roles('admin')
  @ApiOperation({ summary: 'List payroll runs', operationId: 'hr_payroll_runs_list' })
  @ApiResponse({ status: 200, description: 'Payroll runs list' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listPayrollRuns(@Query() query: CursorPaginationDto) {
    const limit = query.limit || 20;
    const cursor = query.cursor;

    const where: Record<string, unknown> = {};
    if (cursor) {
      where.id = { $gt: cursor };
    }

    return this.payrollEngine.listPayrollRuns(where, limit);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Approve payroll', operationId: 'hr_approve_payroll' })
  @ApiResponse({ status: 200, description: 'Payroll approved successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async approvePayrollRun(
    @Param('id') id: string,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    return this.payrollEngine.approvePayrollRun(id, userId);
  }

  @Post(':id/lock')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Lock payroll', operationId: 'hr_lock_payroll' })
  @ApiResponse({ status: 200, description: 'Payroll locked successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async lockPayrollRun(
    @Param('id') id: string,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    const payrollRun = await this.payrollEngine.lockPayrollRun(id, userId);

    // Post to FIN ledger after locking
    await this.payrollFinIntegration.postPayrollToLedger(id, userId);

    return payrollRun;
  }

  @Post('runs/:run_id/export')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Export payroll', operationId: 'hr_payroll_export' })
  @ApiResponse({ status: 201, description: 'Payroll exported successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async exportPayroll(
    @Param('run_id') runId: string,
    @Body() dto: ExportPayrollDto,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    return this.payrollEngine.exportPayroll(runId, dto.format, userId);
  }

  @Post('runs/:run_id/payouts/queue')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Queue payroll payouts', operationId: 'hr_payroll_payouts_queue' })
  @ApiResponse({ status: 201, description: 'Payouts queued successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async queuePayouts(
    @Param('run_id') runId: string,
    @Body() dto: QueuePayoutsDto,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    return this.payrollEngine.queuePayouts(runId, dto.bank_account_id, userId, dto.notes);
  }
}
