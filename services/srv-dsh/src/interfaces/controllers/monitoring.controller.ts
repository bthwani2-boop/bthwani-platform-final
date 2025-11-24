import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Roles } from '@core/guards/rbac.guard';
import { MetricsService } from '../../infrastructure/services/metrics.service';
import { CacheService } from '../../infrastructure/services/cache.service';

@ApiTags('Monitoring')
@Controller('monitoring')
@UseGuards()
export class MonitoringController {
  constructor(
    private readonly metricsService: MetricsService,
    private readonly cacheService: CacheService,
  ) {}

  @Get('health')
  @ApiOperation({ summary: 'Service health check' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'srv-dsh',
      version: '2.2.0',
    };
  }

  @Get('metrics')
  @Roles('admin', 'system')
  @ApiOperation({ summary: 'Get performance metrics' })
  @ApiResponse({ status: 200, description: 'Performance metrics' })
  getMetrics() {
    return this.metricsService.getMetricsSummary();
  }

  @Get('cache/stats')
  @Roles('admin', 'system')
  @ApiOperation({ summary: 'Get cache statistics' })
  @ApiResponse({ status: 200, description: 'Cache statistics' })
  getCacheStats() {
    return this.cacheService.getStats();
  }

  @Get('readiness')
  @ApiOperation({ summary: 'Readiness probe for Kubernetes' })
  @ApiResponse({ status: 200, description: 'Service is ready' })
  getReadiness() {
    // Add actual readiness checks here (database, external services, etc.)
    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('liveness')
  @ApiOperation({ summary: 'Liveness probe for Kubernetes' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  getLiveness() {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
    };
  }
}
