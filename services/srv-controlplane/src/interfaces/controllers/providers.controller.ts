import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { ProvidersService } from '../../application/services/providers.service';
import { ProviderConfigEntity } from '../../infrastructure/entities/provider-config.entity';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-SSOT', 'DASH-ADMIN')
@Controller('api/control-plane/providers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Post()
  @UseGuards(IdempotencyGuard)
  @Roles('admin', 'ops')
  @ApiOperation({ summary: 'Create provider', operationId: 'controlplane_create_provider' })
  @ApiResponse({ status: 201, description: 'Provider created successfully', type: ProviderConfigEntity })
  async createProvider(
    @Body()
    body: {
      provider_key: string;
      provider_name: string;
      provider_type: string;
      config: Record<string, any>;
      enabled?: boolean;
      health_check_url?: string;
      fallback_provider?: string;
      rate_limit?: number;
    },
    @Request() req: any,
  ): Promise<ProviderConfigEntity> {
    const userId = req.user?.id || req.user?.sub || 'system';
    return this.providersService.createProvider(body, userId);
  }

  @Get()
  @Roles('admin', 'ops')
  @ApiOperation({ summary: 'List providers', operationId: 'controlplane_list_providers' })
  @ApiResponse({ status: 200, description: 'Providers list', type: [ProviderConfigEntity] })
  async listProviders(
    @Query('providerType') providerType?: string,
    @Query('enabled') enabled?: boolean,
  ): Promise<ProviderConfigEntity[]> {
    return this.providersService.listProviders({
      providerType,
      enabled: enabled !== undefined ? enabled === true : undefined,
    });
  }

  @Get(':id')
  @Roles('admin', 'ops')
  @ApiOperation({ summary: 'Get provider by ID', operationId: 'controlplane_get_provider' })
  @ApiResponse({ status: 200, description: 'Provider found', type: ProviderConfigEntity })
  async getProvider(@Param('id') id: string): Promise<ProviderConfigEntity> {
    return this.providersService.getProvider(id);
  }

  @Put(':id')
  @UseGuards(IdempotencyGuard)
  @Roles('admin', 'ops')
  @ApiOperation({ summary: 'Update provider', operationId: 'controlplane_update_provider' })
  @ApiResponse({ status: 200, description: 'Provider updated', type: ProviderConfigEntity })
  async updateProvider(
    @Param('id') id: string,
    @Body()
    body: {
      provider_name?: string;
      config?: Record<string, any>;
      enabled?: boolean;
      health_check_url?: string;
      fallback_provider?: string;
      rate_limit?: number;
    },
    @Request() req: any,
  ): Promise<ProviderConfigEntity> {
    const userId = req.user?.id || req.user?.sub || 'system';
    return this.providersService.updateProvider(id, body, userId);
  }

  @Get(':id/health')
  @Roles('admin', 'ops')
  @ApiOperation({ summary: 'Get provider health', operationId: 'controlplane_get_provider_health' })
  @ApiResponse({ status: 200, description: 'Provider health status' })
  async getProviderHealth(@Param('id') id: string) {
    return this.providersService.getProviderHealth(id);
  }
}
