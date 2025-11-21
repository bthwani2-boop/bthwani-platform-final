import { Controller, Post, Body, HttpCode, HttpStatus, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { ExportService } from '../../application/services/export-service.service';

@ApiTags('DASH-FIN')
@Controller('fin/export')
@ApiBearerAuth()
export class FinExportController {
  constructor(private readonly exportService: ExportService) {}

  @Post('payroll')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Export payroll data',
    operationId: 'fin_export_payroll',
  })
  @ApiResponse({ status: 200, description: 'Payroll data exported' })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async exportPayroll(
    @Body() body: { payroll_run_id: string },
    @Res() res: Response,
  ) {
    const result = await this.exportService.exportPayroll({
      payrollRunId: body.payroll_run_id,
      privacyLevel: 'masked',
    });

    res.setHeader('Content-Type', 'application/json');
    res.json(result);
  }

  @Post('settlement')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Export settlement data',
    operationId: 'fin_export_settlement',
  })
  @ApiResponse({ status: 200, description: 'Settlement data exported' })
  @ApiResponse({ status: 400, description: 'Error response', schema: { $ref: '#/components/schemas/Problem' } })
  async exportSettlement(
    @Body() body: { settlement_batch_id: string },
    @Res() res: Response,
  ) {
    const result = await this.exportService.exportSettlement({
      settlementBatchId: body.settlement_batch_id,
      partyIds: undefined,
    });

    res.setHeader('Content-Type', 'application/json');
    res.json(result);
  }
}
