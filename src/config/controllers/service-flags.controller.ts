/**
 * Service Flags Controller
 * 
 * Admin API endpoints for managing service flags from the control panel.
 * Allows enabling/disabling services and endpoints at runtime.
 */

import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { StepUpGuard } from '@core/guards/step-up.guard';
import {
  ServiceFlag,
  ServiceFlagsConfig,
  getAllServiceFlags,
  getServiceFlag,
  updateServiceFlag,
  resetServiceFlags,
  setServiceFlagsProvider,
  loadServiceFlags,
} from '@bthwani/http-core';
import { ServiceFlagsService } from '../services/service-flags.service';

@ApiTags('ADMIN')
@Controller('api/admin/service-flags')
@UseGuards(JwtAuthGuard, RbacGuard, StepUpGuard)
@Roles('admin', 'platform_admin')
@ApiBearerAuth()
export class ServiceFlagsController {
  constructor(private readonly flagsService: ServiceFlagsService) {
    // Set the service as the flags provider on initialization
    setServiceFlagsProvider(flagsService);
    // Load flags from database
    loadServiceFlags().catch(console.error);
  }
  /**
   * Get all service flags
   * GET /api/admin/service-flags
   */
  @Get()
  @ApiOperation({
    summary: 'Get all service flags',
    operationId: 'admin_service_flags_list',
    description: 'Retrieve all service flags configuration for admin dashboard',
  })
  @ApiResponse({
    status: 200,
    description: 'Service flags retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        flags: {
          type: 'object',
          additionalProperties: {
            $ref: '#/components/schemas/ServiceFlag',
          },
        },
        version: { type: 'string' },
        lastUpdated: { type: 'string', format: 'date-time' },
      },
    },
  })
  async getAllFlags(): Promise<ServiceFlagsConfig> {
    // RUNTIME CONFIGURATION: Reload from database to get latest flags
    // This ensures changes take effect immediately without rebuild/restart
    await loadServiceFlags();
    return getAllServiceFlags();
  }

  /**
   * Get specific service flag
   * GET /api/admin/service-flags/:service
   */
  @Get(':service')
  @ApiOperation({
    summary: 'Get service flag',
    operationId: 'admin_service_flags_get',
    description: 'Retrieve flag configuration for a specific service',
  })
  @ApiResponse({
    status: 200,
    description: 'Service flag retrieved successfully',
    schema: {
      $ref: '#/components/schemas/ServiceFlag',
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Service not found',
  })
  async getFlag(@Param('service') service: string): Promise<ServiceFlag | null> {
    // RUNTIME CONFIGURATION: Reload from database to get latest flags
    // This ensures changes take effect immediately without rebuild/restart
    await loadServiceFlags();
    const flag = getServiceFlag(service);
    if (!flag) {
      return null;
    }
    return flag;
  }

  /**
   * Update service flag
   * PATCH /api/admin/service-flags/:service
   */
  @Patch(':service')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update service flag',
    operationId: 'admin_service_flags_update',
    description: 'Update flag configuration for a service (enable/disable service or endpoints)',
  })
  @ApiResponse({
    status: 200,
    description: 'Service flag updated successfully',
    schema: {
      $ref: '#/components/schemas/ServiceFlag',
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request',
  })
  async updateFlag(
    @Param('service') service: string,
    @Body() updates: Partial<ServiceFlag>,
    // TODO: Inject current user from JWT
  ): Promise<ServiceFlag> {
    // TODO: Get current user from JWT for metadata.modifiedBy
    const userId = 'admin'; // Placeholder - get from JWT
    
    // Update via service (persists to database)
    await this.flagsService.updateFlag(service, {
      ...updates,
      metadata: {
        ...updates.metadata,
        modifiedBy: userId,
      },
    });
    
    // RUNTIME CONFIGURATION: Reload flags immediately after update
    // Changes take effect immediately without rebuild/restart
    await loadServiceFlags();
    
    const updated = getServiceFlag(service);
    if (!updated) {
      throw new Error(`Service flag not found: ${service}`);
    }
    
    return updated;
  }

  /**
   * Reset all flags to defaults
   * POST /api/admin/service-flags/reset
   */
  @Post('reset')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reset all service flags',
    operationId: 'admin_service_flags_reset',
    description: 'Reset all service flags to default values (requires Step-Up)',
  })
  @ApiResponse({
    status: 200,
    description: 'All service flags reset to defaults',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        version: { type: 'string' },
        lastUpdated: { type: 'string', format: 'date-time' },
      },
    },
  })
  async resetFlags(): Promise<{ message: string; version: string; lastUpdated: string }> {
    // Reset via service (persists to database)
    await this.flagsService.resetFlags();
    
    // RUNTIME CONFIGURATION: Reload flags immediately after reset
    // Changes take effect immediately without rebuild/restart
    await loadServiceFlags();
    
    const config = getAllServiceFlags();
    
    return {
      message: 'All service flags reset to defaults',
      version: config.version,
      lastUpdated: config.lastUpdated,
    };
  }
}

