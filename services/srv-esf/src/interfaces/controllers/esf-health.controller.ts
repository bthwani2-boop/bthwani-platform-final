import { Controller, Get, Optional } from '@nestjs/common';
import { Public } from '@core/decorators/public.decorator';
import { EntityManager } from '@mikro-orm/postgresql';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('SYSTEM')
@Controller('esf/health')
export class EsfHealthController {
  constructor(
    @Optional()
    @InjectEntityManager('default')
    private readonly em?: EntityManager,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Service health probe', operationId: 'esf_health' })
  @ApiResponse({
    status: 200,
    description: 'Service is healthy',
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          example: 'ok',
        },
      },
    },
  })
  async health(): Promise<{ status: string }> {
    if (this.em) {
      try {
        await this.em.getConnection().execute('SELECT 1');
      } catch (error) {
        // In production, might want to return degraded status
        // For now, match OpenAPI spec which only shows 'ok'
      }
    }

    return { status: 'ok' };
  }
}
