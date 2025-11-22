import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
  Param,
  Query,
  Body,
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { Roles } from '@core/guards/rbac.guard';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { DshStoreService } from '../../application/services/dsh-store.service';
import { DshPartnersService } from '../../application/services/dsh-partners.service';
import { DshCaptainsService } from '../../application/services/dsh-captains.service';

@ApiTags('APP-USER')
@Controller('api/dls')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DshMiscApiController {
  constructor(
    private readonly storeService: DshStoreService,
    private readonly partnersService: DshPartnersService,
    private readonly captainsService: DshCaptainsService,
  ) {}

  @Get('cancel-reasons')
  @ApiOperation({ summary: 'List order cancellation reasons' })
  @Roles('user', 'partner', 'captain')
  async listCancelReasons(): Promise<unknown> {
    return {
      reasons: [
        { code: 'CUSTOMER_REQUEST', label: 'Customer Request' },
        { code: 'OUT_OF_STOCK', label: 'Out of Stock' },
        { code: 'RESTAURANT_CLOSED', label: 'Restaurant Closed' },
        { code: 'DELIVERY_UNAVAILABLE', label: 'Delivery Unavailable' },
      ],
    };
  }

  @Post('quotes')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Create preliminary quote or slot for Dark-Store' })
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  async createQuote(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storeService.createQuote(user.sub, body, idempotencyKey);
  }

  @Get('slots')
  @ApiOperation({ summary: 'List general Dark-Store delivery/pickup slots' })
  @Roles('user')
  async listSlots(@Query('date') date?: string): Promise<unknown> {
    return this.storeService.listSlots(date);
  }

  @Get('stores/:store_id')
  @ApiOperation({ summary: 'Get store details' })
  @Roles('user', 'partner', 'admin')
  async getStore(@Param('store_id') storeId: string): Promise<unknown> {
    return this.storeService.getStore(storeId);
  }

  @Patch('stores/:store_id')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Update store profile, hours, contacts' })
  @HttpCode(HttpStatus.OK)
  @Roles('partner', 'admin')
  async updateStore(
    @Param('store_id') storeId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storeService.updateStore(storeId, body, idempotencyKey);
  }

  @Put('stores/:store_id/commission')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Set sales commission policy; write to audit logs' })
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  async setCommission(
    @Param('store_id') storeId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storeService.setCommission(storeId, body, idempotencyKey);
  }

  @Put('stores/:store_id/delivery-modes')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Enable platform/partner/pickup modes as agreed with the partner' })
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'partner')
  async setDeliveryModes(
    @Param('store_id') storeId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storeService.setDeliveryModes(storeId, body, idempotencyKey);
  }

  @Put('stores/:store_id/zones')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Define delivery coverage zones for the store' })
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'partner')
  async setZones(
    @Param('store_id') storeId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storeService.setZones(storeId, body, idempotencyKey);
  }

  @Post('inbound/messages')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Inbound provider messages webhook' })
  @HttpCode(HttpStatus.OK)
  @Roles('system')
  async inboundMessages(
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
    @Headers('x-signature') signature?: string,
  ): Promise<unknown> {
    return this.partnersService.handleInboundMessages(body, idempotencyKey, signature);
  }

  @Post('partner/inbound/status')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Inbound status webhook from external partner middleware' })
  @HttpCode(HttpStatus.OK)
  @Roles('system')
  async inboundStatus(
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
    @Headers('x-signature') signature?: string,
  ): Promise<unknown> {
    return this.partnersService.handleInboundStatus(body, idempotencyKey, signature);
  }

  @Post('thwani/captain/requests/:request_id')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Accept thwani request as captain' })
  @HttpCode(HttpStatus.OK)
  @Roles('captain')
  async acceptThwaniRequest(
    @CurrentUser() user: JwtPayload,
    @Param('request_id') requestId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: unknown,
  ): Promise<unknown> {
    return this.captainsService.acceptThwaniRequest(user.sub, requestId, idempotencyKey, body);
  }
}
