import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PayrollStatusWebhookDto } from '../dto/payroll-status-webhook.dto';
import { PayrollEngine } from '../../application/services/payroll-engine.service';

@ApiTags('SYSTEM')
@Controller('api/hr/inbound')
export class HrWebhookController {
  constructor(private readonly payrollEngine: PayrollEngine) {}

  @Post('payroll-status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Payroll status webhook', operationId: 'hr_payroll_status_webhook' })
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async payrollStatusWebhook(@Body() dto: PayrollStatusWebhookDto): Promise<{ received: boolean }> {
    // Process webhook (placeholder - should verify HMAC signature)
    await this.payrollEngine.processPayrollStatusWebhook({
      runId: dto.run_id,
      status: dto.status,
      message: dto.message,
      timestamp: dto.timestamp ? new Date(dto.timestamp) : new Date(),
    });

    return { received: true };
  }
}

