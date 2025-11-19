import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SndMetricsCollectorService } from '../services/metrics-collector.service';
import {
  SndProviderService,
  CreateProviderDto,
  UpdateProviderDto,
} from '../services/provider.service';
import { SndRequestCommandService } from '../services/request-command.service';
import { UpdateConfigDto } from '../dto/admin/update-config.dto';
import { UpdatePricingProfileDto } from '../dto/admin/update-pricing-profile.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { RbacGuard } from '../../../core/guards/rbac.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';

@ApiTags('SND Admin')
@Controller('api/snd/admin')
@UseGuards(JwtAuthGuard, RbacGuard)
export class SndAdminController {
  constructor(
    private readonly metricsCollectorService: SndMetricsCollectorService,
    private readonly providerService: SndProviderService,
    private readonly requestCommandService: SndRequestCommandService,
  ) {}

  @Get('config')
  @ApiOperation({ summary: 'Get SND configuration' })
  @ApiResponse({ status: 200, description: 'Configuration retrieved' })
  async getConfig() {
    return { message: 'Config endpoint - to be implemented' };
  }

  @Patch('config')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update SND configuration' })
  @ApiResponse({ status: 200, description: 'Configuration updated' })
  async updateConfig(@Body() updateDto: UpdateConfigDto, @CurrentUser() user: JwtPayload) {
    return { message: 'Config update endpoint - to be implemented', dto: updateDto };
  }

  @Patch('pricing')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update pricing profile' })
  @ApiResponse({ status: 200, description: 'Pricing profile updated' })
  async updatePricingProfile(
    @Body() updateDto: UpdatePricingProfileDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return { message: 'Pricing update endpoint - to be implemented', dto: updateDto };
  }

  @Get('kpis')
  @ApiOperation({ summary: 'Get SND KPIs' })
  @ApiResponse({ status: 200, description: 'KPIs retrieved' })
  async getKPIs(@Query() query?: { startDate?: string; endDate?: string }) {
    if (!query) {
      return this.metricsCollectorService.getKPIs();
    }
    const options: {
      startDate?: Date;
      endDate?: Date;
    } = {};
    if (query.startDate) {
      options.startDate = new Date(query.startDate);
    }
    if (query.endDate) {
      options.endDate = new Date(query.endDate);
    }
    return this.metricsCollectorService.getKPIs(
      Object.keys(options).length > 0 ? options : undefined,
    );
  }

  // Provider Management Endpoints

  @Get('providers')
  @ApiOperation({ summary: 'List all providers' })
  @ApiResponse({ status: 200, description: 'Providers listed' })
  async listProviders(
    @Query()
    query?: {
      isActive?: boolean;
      isVerified?: boolean;
      categoryId?: string;
      limit?: number;
      offset?: number;
    },
  ) {
    return this.providerService.listProviders({
      isActive: query?.isActive,
      isVerified: query?.isVerified,
      categoryId: query?.categoryId,
      limit: query?.limit,
      offset: query?.offset,
    });
  }

  @Get('providers/:provider_id')
  @ApiOperation({ summary: 'Get provider details' })
  @ApiResponse({ status: 200, description: 'Provider details' })
  async getProvider(@Param('provider_id') providerId: string) {
    return this.providerService.getProvider(providerId);
  }

  @Post('providers')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new provider' })
  @ApiResponse({ status: 201, description: 'Provider created' })
  async createProvider(
    @Body() createDto: CreateProviderDto,
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    return this.providerService.createProvider(createDto, user.sub);
  }

  @Patch('providers/:provider_id')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update provider' })
  @ApiResponse({ status: 200, description: 'Provider updated' })
  async updateProvider(
    @Param('provider_id') providerId: string,
    @Body() updateDto: UpdateProviderDto,
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    return this.providerService.updateProvider(providerId, updateDto, user.sub);
  }

  @Post('providers/:provider_id/assign')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Assign provider to request' })
  @ApiResponse({ status: 200, description: 'Provider assigned' })
  async assignProvider(
    @Param('provider_id') providerId: string,
    @Body() body: { request_id: string },
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    const request = await this.requestCommandService.acceptRequest(body.request_id, providerId);
    return request;
  }

  @Delete('providers/:provider_id')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete provider' })
  @ApiResponse({ status: 204, description: 'Provider deleted' })
  async deleteProvider(
    @Param('provider_id') providerId: string,
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    await this.providerService.deleteProvider(providerId, user.sub);
  }
}
