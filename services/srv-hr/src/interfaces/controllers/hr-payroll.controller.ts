import {
  Controller,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { PayrollEngine } from '../../application/services/payroll-engine.service';
import { PayrollFinIntegrationService } from '../../application/services/payroll-fin-integration.service';
import { CalculatePayrollDto } from '../dto/calculate-payroll.dto';

@ApiTags('HR Payroll')
@Controller('hr/payroll')
@ApiBearerAuth()
export class HrPayrollController {
  constructor(
    private readonly payrollEngine: PayrollEngine,
    private readonly payrollFinIntegration: PayrollFinIntegrationService,
  ) {}

  @Post('calculate')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Calculate payroll for a period' })
  @ApiResponse({ status: 201, description: 'Payroll calculated' })
  async calculatePayroll(
    @Body() dto: CalculatePayrollDto,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    const input: {
      cycle: string;
      periodStart: Date;
      periodEnd: Date;
      employeeIds?: string[];
      runBy: string;
    } = {
      cycle: dto.cycle,
      periodStart: new Date(dto.period_start),
      periodEnd: new Date(dto.period_end),
      runBy: userId,
    };
    if (dto.employee_ids) {
      input.employeeIds = dto.employee_ids;
    }
    return this.payrollEngine.calculatePayroll(input);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve payroll run' })
  @ApiResponse({ status: 200, description: 'Payroll run approved' })
  async approvePayrollRun(
    @Param('id') id: string,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    return this.payrollEngine.approvePayrollRun(id, userId);
  }

  @Post(':id/lock')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Lock payroll run (immutable after lock)' })
  @ApiResponse({ status: 200, description: 'Payroll run locked' })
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
}

