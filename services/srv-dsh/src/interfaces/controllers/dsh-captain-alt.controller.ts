import { Controller, Patch, Param, Headers, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { Roles } from '@core/guards/rbac.guard';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { DshCaptainsService } from '../../application/services/dsh-captains.service';

@ApiTags('APP-CAPTAIN')
@Controller('dls/captains/orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Roles('captain')
export class DshCaptainAltController {
  constructor(private readonly captainsService: DshCaptainsService) {}

  @Patch(':order_id')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Accept order (alternative path)' })
  @HttpCode(HttpStatus.OK)
  async acceptOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: { estimated_arrival?: string },
  ): Promise<unknown> {
    return this.captainsService.acceptOrder(user.sub, orderId, idempotencyKey, body);
  }
}
