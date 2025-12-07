import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/core';

@ApiTags('SYSTEM')
@Controller('health')
export class ControlPlaneHealthController {
  constructor(@InjectEntityManager('default') private readonly em: EntityManager) {}

  @Get()
  @ApiOperation({ summary: 'Health check (liveness)', operationId: 'controlplane_health_check' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness check', operationId: 'controlplane_health_ready' })
  @ApiResponse({ status: 200, description: 'Service is ready' })
  @ApiResponse({ status: 503, description: 'Service is not ready' })
  async readinessCheck(): Promise<{ status: string; database: string; timestamp: string }> {
    try {
      // Check database connection
      await this.em.getConnection().execute('SELECT 1');
      return {
        status: 'ready',
        database: 'connected',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        status: 'not_ready',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      };
    }
  }
}
