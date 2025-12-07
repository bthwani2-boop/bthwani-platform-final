import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { DepreciationEngine } from '../../application/services/depreciation-engine.service';
import { DepreciationFinIntegrationService } from '../../application/services/depreciation-fin-integration.service';
import { CalculateDepreciationDto } from '../dto/calculate-depreciation.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';
import { DepreciationEntryEntity } from '../../infrastructure/entities/depreciation-entry.entity';

@ApiTags('DASH-FIN')
@Controller('assets/depreciation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class AssetsDepreciationController {
  constructor(
    private readonly depreciationEngine: DepreciationEngine,
    private readonly depreciationFinIntegration: DepreciationFinIntegrationService,
  ) {}

  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Calculate depreciation', operationId: 'assets_calculate_depreciation' })
  @ApiResponse({ status: 200, description: 'Depreciation calculated', type: DepreciationEntryEntity })
  @ApiResponse({ status: 400, description: 'Error response' })
  async calculateDepreciation(
    @Body() dto: CalculateDepreciationDto,
  ): Promise<DepreciationEntryEntity> {
    const userId = req.user?.sub || req.user?.id || 'system';

    // Extract month part from period (YYYY-MM-DD -> YYYY-MM)
    const periodMonth = dto.period.substring(0, 7); // YYYY-MM format

    const entry = await this.depreciationEngine.calculateDepreciationForAsset(
      dto.asset_id,
      periodMonth,
    );

    // Post to FIN ledger after calculation
    await this.depreciationFinIntegration.postDepreciationToLedger(periodMonth, userId);

    // Transform period from YYYY-MM to YYYY-MM-01 to match OpenAPI date format (YYYY-MM-DD)
    const response = {
      ...entry,
      period: `${entry.period}-01`,
    };

    return response as DepreciationEntryEntity;
  }
}
