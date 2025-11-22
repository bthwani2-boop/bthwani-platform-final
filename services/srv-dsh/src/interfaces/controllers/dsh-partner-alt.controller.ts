import { Controller, Post, Param, Headers, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { Roles } from '@core/guards/rbac.guard';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { DshPartnersService } from '../../application/services/dsh-partners.service';

@ApiTags('APP-PARTNER')
@Controller('dls/partner/orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Roles('partner')
export class DshPartnerAltController {
  constructor(private readonly partnersService: DshPartnersService) {}

  @Post(':order_id')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Accept order (alternative path)' })
  @HttpCode(HttpStatus.OK)
  async acceptOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    return this.partnersService.acceptOrder(user.sub, orderId, idempotencyKey);
  }
}
