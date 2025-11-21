import { Controller, Get, Optional } from '@nestjs/common';
import { Public } from '@core/decorators/public.decorator';
import { EntityManager } from '@mikro-orm/postgresql';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('SYSTEM')
@Controller('api/mrf/health')
export class MrfHealthController {
  constructor(
    @Optional()
    @InjectEntityManager('default')
    private readonly em?: EntityManager,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Service health probe', operationId: 'mrf_health' })
  @ApiResponse({
    status: 200,
    description: 'Service is healthy',
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['ok', 'degraded'],
        },
        timestamp: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
  })
  async health(): Promise<{ status: string; timestamp: string }> {
    let status: 'ok' | 'degraded' = 'ok';

    if (this.em) {
      try {
        await this.em.getConnection().execute('SELECT 1');
      } catch (error) {
        status = 'degraded';
        if (process.env.NODE_ENV === 'production') {
          status = 'degraded';
        }
      }
    }

    return {
      status,
      timestamp: new Date().toISOString(),
    };
  }
}

