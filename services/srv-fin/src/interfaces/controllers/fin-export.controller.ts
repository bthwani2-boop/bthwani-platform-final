import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { ExportService } from '../../application/services/export-service.service';

@ApiTags('FIN Export')
@Controller('fin/export')
@ApiBearerAuth()
export class FinExportController {
  constructor(private readonly exportService: ExportService) {}

  @Post('payroll')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Export payroll to Excel (CSV format)' })
  @ApiResponse({ status: 200, description: 'Payroll exported' })
  async exportPayroll(
    @Body() body: { payroll_run_id: string; privacy_level?: 'masked' | 'full' },
    @Res() res: Response,
  ) {
    const result = await this.exportService.exportPayroll({
      payrollRunId: body.payroll_run_id,
      privacyLevel: body.privacy_level,
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.data);
  }

  @Post('settlement')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Export settlement batch to Excel (CSV format)' })
  @ApiResponse({ status: 200, description: 'Settlement exported' })
  async exportSettlement(
    @Body() body: { settlement_batch_id: string; party_ids?: string[] },
    @Res() res: Response,
  ) {
    const result = await this.exportService.exportSettlement({
      settlementBatchId: body.settlement_batch_id,
      partyIds: body.party_ids,
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.data);
  }
}

