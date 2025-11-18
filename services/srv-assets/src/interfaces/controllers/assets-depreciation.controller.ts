import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { DepreciationEngine } from '../../application/services/depreciation-engine.service';
import { DepreciationFinIntegrationService } from '../../application/services/depreciation-fin-integration.service';
import { CalculateDepreciationDto } from '../dto/calculate-depreciation.dto';

@ApiTags('Assets Depreciation')
@Controller('assets/depreciation')
@ApiBearerAuth()
export class AssetsDepreciationController {
  constructor(
    private readonly depreciationEngine: DepreciationEngine,
    private readonly depreciationFinIntegration: DepreciationFinIntegrationService,
  ) {}

  @Post('calculate')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Calculate depreciation for a period' })
  @ApiResponse({ status: 201, description: 'Depreciation calculated' })
  async calculateDepreciation(
    @Body() dto: CalculateDepreciationDto,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    const entries = await this.depreciationEngine.calculateDepreciation({
      period: dto.period,
      assetIds: dto.asset_ids || undefined,
    });

    // Post to FIN ledger after calculation
    if (entries.length > 0) {
      await this.depreciationFinIntegration.postDepreciationToLedger(
        dto.period,
        userId,
      );
    }

    return entries;
  }
}

