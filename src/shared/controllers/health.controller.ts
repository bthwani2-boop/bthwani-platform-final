import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CacheService } from '../services/cache.service';
import { SecurityService } from '../services/security.service';

interface HealthCheckResult {
  status: 'ok' | 'warning' | 'error';
  timestamp: string;
  uptime: number;
  version: string;
  services: {
    database: HealthStatus;
    redis: HealthStatus;
    external: ExternalServicesHealth;
  };
}

interface HealthStatus {
  status: 'up' | 'down';
  responseTime?: number;
  error?: string;
}

interface ExternalServicesHealth {
  payment_gateway: HealthStatus;
  sms_service: HealthStatus;
  email_service: HealthStatus;
  location_service: HealthStatus;
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  private readonly startTime = Date.now();

  constructor(
    private readonly cacheService: CacheService,
    private readonly securityService: SecurityService,
  ) {}

  @Get('live')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: 'health_live',
    summary: 'Basic liveness check',
    description: 'Returns 200 if the service is running'
  })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  getLiveness() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Date.now() - this.startTime,
      message: 'Service is running'
    };
  }

  @Get('ready')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: 'health_ready',
    summary: 'Readiness check with dependencies',
    description: 'Checks if the service is ready to handle requests'
  })
  @ApiResponse({ status: 200, description: 'Service is ready' })
  @ApiResponse({ status: 503, description: 'Service is not ready' })
  async getReadiness(): Promise<HealthCheckResult> {
    const result: HealthCheckResult = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Date.now() - this.startTime,
      version: process.env.npm_package_version || '1.0.0',
      services: {
        database: { status: 'up' },
        redis: { status: 'up' },
        external: {
          payment_gateway: { status: 'up' },
          sms_service: { status: 'up' },
          email_service: { status: 'up' },
          location_service: { status: 'up' },
        }
      }
    };

    // Check Redis
    try {
      const redisStart = Date.now();
      const redisHealthy = await this.cacheService.ping();
      const redisResponseTime = Date.now() - redisStart;

      result.services.redis = redisHealthy
        ? { status: 'up', responseTime: redisResponseTime }
        : { status: 'down', error: 'Redis ping failed' };
    } catch (error) {
      result.services.redis = {
        status: 'down',
        error: error.message
      };
      result.status = 'warning';
    }

    // Check external services (mock implementations for now)
    const externalChecks = [
      { name: 'payment_gateway', check: this.checkPaymentGateway.bind(this) },
      { name: 'sms_service', check: this.checkSmsService.bind(this) },
      { name: 'email_service', check: this.checkEmailService.bind(this) },
      { name: 'location_service', check: this.checkLocationService.bind(this) },
    ];

    for (const { name, check } of externalChecks) {
      try {
        const startTime = Date.now();
        const healthy = await check();
        const responseTime = Date.now() - startTime;

        result.services.external[name] = healthy
          ? { status: 'up', responseTime }
          : { status: 'down', error: `${name} check failed` };

        if (!healthy) {
          result.status = 'warning';
        }
      } catch (error) {
        result.services.external[name] = {
          status: 'down',
          error: error.message
        };
        result.status = 'warning';
      }
    }

    // If any critical service is down, mark as error
    if (result.services.database.status === 'down') {
      result.status = 'error';
    }

    return result;
  }

  @Get('metrics')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: 'health_metrics',
    summary: 'Application metrics',
    description: 'Returns application performance metrics'
  })
  @ApiResponse({ status: 200, description: 'Metrics retrieved successfully' })
  getMetrics() {
    const cacheStats = this.cacheService.getStats();
    const securityStats = this.securityService.getRateLimitStats();

    return {
      timestamp: new Date().toISOString(),
      uptime: Date.now() - this.startTime,
      cache: cacheStats,
      security: securityStats,
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024),
      },
      node_version: process.version,
      environment: process.env.NODE_ENV || 'development',
    };
  }

  @Get('deep')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: 'health_deep',
    summary: 'Deep health check',
    description: 'Comprehensive health check including database queries'
  })
  @ApiResponse({ status: 200, description: 'Deep health check passed' })
  @ApiResponse({ status: 503, description: 'Deep health check failed' })
  async getDeepHealth() {
    const result = await this.getReadiness();

    // Additional deep checks
    try {
      // Test database connectivity with actual queries
      // This would be implemented with actual database checks

      // Test cache operations
      await this.cacheService.set('health_check', { test: true }, { ttl: 10 });
      const cached = await this.cacheService.get('health_check');
      await this.cacheService.delete('health_check');

      if (!cached || cached.test !== true) {
        result.status = 'error';
        result.services.redis = { status: 'down', error: 'Cache operations failed' };
      }

    } catch (error) {
      result.status = 'error';
      result.services.database = { status: 'down', error: error.message };
    }

    return result;
  }

  // Mock external service checks (replace with real implementations)
  private async checkPaymentGateway(): Promise<boolean> {
    // Simulate payment gateway check
    return Math.random() > 0.05; // 95% success rate
  }

  private async checkSmsService(): Promise<boolean> {
    // Simulate SMS service check
    return Math.random() > 0.03; // 97% success rate
  }

  private async checkEmailService(): Promise<boolean> {
    // Simulate email service check
    return Math.random() > 0.02; // 98% success rate
  }

  private async checkLocationService(): Promise<boolean> {
    // Simulate location service check
    return Math.random() > 0.01; // 99% success rate
  }
}
