import {
  Controller,
  Get,
  Patch,
  Query,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SndMetricsCollectorService } from '../services/metrics-collector.service';
import { UpdateConfigDto } from '../dto/admin/update-config.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { RbacGuard } from '../../../core/guards/rbac.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';
import { StepUpGuard } from '../../../core/guards/step-up.guard';

@ApiTags('DASH-ADMIN')
@Controller('api/snd/admin')
@UseGuards(JwtAuthGuard, RbacGuard)
export class SndAdminController {
  constructor(
    private readonly metricsCollectorService: SndMetricsCollectorService,
  ) {}

  @Get('config')
  @ApiOperation({ 
    summary: 'Get SND configuration',
    operationId: 'snd_admin_config_get',
    description: 'Get SND service configuration (admin only)'
  })
  @ApiResponse({ status: 200, description: 'Configuration' })
  async getConfig(
    @Query('scope') scope?: string,
    @Query('scope_value') scopeValue?: string,
    @Query('category_id') categoryId?: string,
  ) {
    return { message: 'Config endpoint - to be implemented', scope, scopeValue, categoryId };
  }

  @Patch('config')
  @UseGuards(IdempotencyGuard, StepUpGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Update SND configuration',
    operationId: 'snd_admin_config_update',
    description: 'Update SND service configuration (admin only, step-up required)'
  })
  @ApiResponse({ status: 200, description: 'Configuration updated successfully' })
  async updateConfig(
    @Body() updateDto: UpdateConfigDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return { message: 'Config update endpoint - to be implemented', dto: updateDto };
  }


  @Get('kpis')
  @ApiOperation({ 
    summary: 'Get SND KPIs',
    operationId: 'snd_admin_kpis',
    description: 'Get SND service KPIs and metrics (admin/ops/finance only)'
  })
  @ApiResponse({ status: 200, description: 'KPIs and metrics' })
  async getKPIs(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const options: {
      startDate?: Date;
      endDate?: Date;
    } = {};
    if (startDate) {
      options.startDate = new Date(startDate);
    }
    if (endDate) {
      options.endDate = new Date(endDate);
    }
    return this.metricsCollectorService.getKPIs(
      Object.keys(options).length > 0 ? options : undefined,
    );
  }
}
