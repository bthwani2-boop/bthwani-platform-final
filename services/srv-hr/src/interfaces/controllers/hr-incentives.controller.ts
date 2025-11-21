import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/core';
import { ConfigureIncentivesDto } from '../dto/configure-incentives.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-HR')
@Controller('api/hr/incentives')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrIncentivesController {
  constructor(
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Post('configure')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Configure incentives', operationId: 'hr_incentives_configure' })
  @ApiResponse({ status: 200, description: 'Incentives configured successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async configureIncentives(@Body() dto: ConfigureIncentivesDto): Promise<{
    id: string;
    pool_amount: number;
    currency: string;
    rules: Record<string, unknown>;
    is_active: boolean;
    created_at: string;
    updated_at: string;
  }> {
    // Store incentives config (placeholder - should use proper entity/repository)
    const configId = `incentives-${Date.now()}`;

    return {
      id: configId,
      pool_amount: dto.pool_amount,
      currency: dto.currency || 'YER',
      rules: dto.rules || {},
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }
}

