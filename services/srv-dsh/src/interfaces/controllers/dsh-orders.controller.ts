import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { DshOrdersService } from '../../application/services/dsh-orders.service';
import { CreateOrderDto } from '../dto/create-order.dto';
import { GetOrderDto } from '../dto/get-order.dto';
import { ListOrdersDto } from '../dto/list-orders.dto';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RateLimitGuard } from '@core/guards/rate-limit.guard';
import { WalletLedgerGuard, FinancialOperation } from '../../infrastructure/guards/wallet-ledger.guard';

@Controller('dls/orders')
@UseGuards(RbacGuard, RateLimitGuard)
export class DshOrdersController {
  constructor(private readonly ordersService: DshOrdersService) {}

  @Post()
  @UseGuards(IdempotencyGuard, WalletLedgerGuard)
  @FinancialOperation()
  @Roles('customer', 'partner')
  @HttpCode(HttpStatus.CREATED)
  async createOrder(
    @Body() createOrderDto: CreateOrderDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    // Idempotency-Key is validated by IdempotencyGuard
    // Wallet-Ledger invariant validated by WalletLedgerGuard
    // Customer ID extracted from JWT token
    return this.ordersService.createOrder(createOrderDto, idempotencyKey, user.sub);
  }

  @Get(':order_id')
  @Roles('customer', 'captain', 'partner', 'admin')
  async getOrder(@Param() params: GetOrderDto, @CurrentUser() user: JwtPayload): Promise<unknown> {
    // Extract customer ID from JWT token for RBAC check
    return this.ordersService.getOrder(params.order_id, user.sub);
  }

  @Get()
  @Roles('customer', 'captain', 'partner', 'admin')
  async listOrders(
    @Query() query: ListOrdersDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    // Extract customer ID from JWT token
    return this.ordersService.listOrders(query, user.sub);
  }

  @Patch(':order_id/cancel')
  @UseGuards(WalletLedgerGuard)
  @FinancialOperation()
  @Roles('customer', 'admin')
  async cancelOrder(
    @Param('order_id') orderId: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    // Wallet-Ledger invariant validated by WalletLedgerGuard
    return this.ordersService.cancelOrder(orderId, user.sub);
  }
}
