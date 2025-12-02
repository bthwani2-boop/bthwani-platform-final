import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';
import { Roles } from '../../../core/guards/rbac.guard';
import { PartnerAuthService } from '../services/partner-auth.service';
import { PartnerRoleService } from '../services/partner-role.service';
import { PartnerBranchRepository } from '../repositories/partner-branch.repository';
// Import services from other modules
import { DshPartnersService } from '../../../../services/srv-dsh/src/application/services/dsh-partners.service';
import { DshStoreService } from '../../../../services/srv-dsh/src/application/services/dsh-store.service';
import { DshOrderChatService } from '../../../../services/srv-dsh/src/application/services/dsh-order-chat.service';
import { BookingQueryService } from '../../../../services/srv-arb/src/application/services/booking-query.service';
import { BookingCommandService } from '../../../../services/srv-arb/src/application/services/booking-command.service';
import { ArbChatService } from '../../../../services/srv-arb/src/application/services/chat.service';
import { BalanceService } from '../../../../services/srv-wlt/src/application/services/balance.service';
import { SettlementService } from '../../../../services/srv-wlt/src/application/services/settlement.service';
import { ExportService } from '../../../../services/srv-wlt/src/application/services/export.service';
import { AccountService } from '../../../../services/srv-wlt/src/application/services/account.service';
import { SubscriptionService } from '../../../../services/srv-wlt/src/application/services/subscription.service';
import { CoaMappingService } from '../../../../services/srv-wlt/src/application/services/coa-mapping.service';
// Import entities/types
import { AccountType } from '../../../../services/srv-wlt/src/infrastructure/entities/account.entity';
import { EntryCategory } from '../../../../services/srv-wlt/src/infrastructure/entities/journal-entry.entity';

/**
 * Partner API Controller (APP-PARTNER)
 *
 * This controller provides API endpoints for APP-PARTNER matching OpenAPI spec.
 * All endpoints match the OpenAPI specification exactly at /partner/* paths.
 *
 * All endpoints require:
 * - JWT authentication (except login/refresh)
 * - Partner role
 * - Idempotency-Key for mutating operations
 */
@ApiTags('APP-PARTNER')
@Controller('partner')
export class PartnerApiController {
  constructor(
    private readonly authService: PartnerAuthService,
    private readonly roleService: PartnerRoleService,
    private readonly partnerBranchRepository: PartnerBranchRepository,
    private readonly dshPartnersService: DshPartnersService,
    private readonly dshStoreService: DshStoreService,
    private readonly dshOrderChatService: DshOrderChatService,
    private readonly bookingQueryService: BookingQueryService,
    private readonly bookingCommandService: BookingCommandService,
    private readonly arbChatService: ArbChatService,
    private readonly balanceService: BalanceService,
    private readonly settlementService: SettlementService,
    private readonly exportService: ExportService,
    private readonly accountService: AccountService,
    private readonly subscriptionService: SubscriptionService,
    private readonly coaMappingService: CoaMappingService,
  ) {}

  // ==================== Authentication ====================

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_profile_get',
    summary: 'Get partner profile',
    description: 'Get current partner profile and store information',
  })
  async getProfile(@CurrentUser() user: JwtPayload): Promise<unknown> {
    return this.authService.getProfile(user.sub);
  }

  // ==================== DSH Orders ====================

  @Get('orders')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_orders_list',
    summary: 'List partner orders',
    description: 'List orders for authenticated partner with filters and cursor pagination',
  })
  async listOrders(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
    @Query('service') service?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'orders', 'read');
    const result = await this.dshPartnersService.listOrders(user.sub, {
      ...(status ? { status } : {}),
      ...(cursor ? { cursor } : {}),
      ...(limit ? { limit } : {}),
    });

    return {
      items: result.items || [],
      next_cursor: result.nextCursor || null,
      prev_cursor: result.prevCursor || null,
    };
  }

  @Get('orders/:order_id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_orders_get',
    summary: 'Get order details',
    description: 'Get order details by ID',
  })
  async getOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'orders', 'read');
    return this.dshPartnersService.getOrder(user.sub, orderId);
  }

  @Post('orders/:order_id/accept')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_orders_accept',
    summary: 'Accept order',
    description: 'Accept order for fulfillment (partner or pickup modes)',
  })
  @HttpCode(HttpStatus.OK)
  async acceptOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'orders', 'update');
    return this.dshPartnersService.acceptOrder(user.sub, orderId, idempotencyKey);
  }

  @Post('orders/:order_id/reject')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_orders_reject',
    summary: 'Reject order',
    description: 'Reject order with reason',
  })
  @HttpCode(HttpStatus.OK)
  async rejectOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { reason: string },
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'orders', 'update');
    return this.dshPartnersService.rejectOrder(user.sub, orderId, idempotencyKey, body.reason);
  }

  @Post('orders/:order_id/ready')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_orders_ready',
    summary: 'Mark order as ready',
    description: 'Mark order as ready for pickup/delivery',
  })
  @HttpCode(HttpStatus.OK)
  async markOrderReady(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'orders', 'update');
    return this.dshPartnersService.markReady(user.sub, orderId, idempotencyKey);
  }

  @Post('orders/:order_id/handoff')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_orders_handoff',
    summary: 'Handoff order to platform',
    description: 'Handoff order to platform captain for delivery',
  })
  @HttpCode(HttpStatus.OK)
  async handoffOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'orders', 'update');
    return this.dshPartnersService.handoffOrder(user.sub, orderId, idempotencyKey);
  }

  @Get('orders/:order_id/chat/messages')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_chat_messages_list',
    summary: 'List chat messages',
    description: 'List chat messages for an order (phone numbers masked)',
  })
  async listOrderChatMessages(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'orders', 'read');
    const result = await this.dshOrderChatService.getMessages(
      orderId,
      user.sub,
      cursor,
      limit || 20,
    );

    const messages = result.items.map((msg: any) => ({
      id: msg.id,
      body: msg.body, // Already masked by service
      sender_id: msg.sender_id,
      created_at: msg.created_at.toISOString(),
    }));

    return {
      items: messages,
      next_cursor: result.nextCursor || null,
    };
  }

  @Post('orders/:order_id/chat/messages')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_chat_messages_create',
    summary: 'Send chat message',
    description: 'Send a chat message (phone numbers and links masked)',
  })
  @HttpCode(HttpStatus.CREATED)
  async createOrderChatMessage(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { body: string },
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'orders', 'update');
    const message = await this.dshOrderChatService.createMessage(
      orderId,
      user.sub,
      { body: body.body },
      idempotencyKey,
    );

    return {
      id: message.id,
      body: message.body,
      sender_id: message.sender_id,
      created_at: message.created_at.toISOString(),
    };
  }

  // ==================== ARB Bookings ====================

  @Get('bookings')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_bookings_list',
    summary: 'List partner bookings',
    description: 'List bookings for authenticated partner with filters and cursor pagination',
  })
  async listBookings(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'bookings', 'read');
    const result = await this.bookingQueryService.findByPartner(user.sub, {
      ...(status ? { status: status as any } : {}),
      ...(cursor ? { cursor } : {}),
      ...(limit ? { limit } : {}),
    });

    return {
      items: (result as any).items || [],
      next_cursor: (result as any).nextCursor || null,
      prev_cursor: (result as any).prevCursor || null,
    };
  }

  @Get('bookings/:booking_id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_bookings_get',
    summary: 'Get booking details',
    description: 'Get booking details by ID',
  })
  async getBooking(
    @CurrentUser() user: JwtPayload,
    @Param('booking_id') bookingId: string,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'bookings', 'read');
    return this.bookingQueryService.findOne(bookingId, user.sub, 'partner');
  }

  @Post('bookings/:booking_id/confirm')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_bookings_confirm',
    summary: 'Confirm booking',
    description: 'Confirm booking (partner only)',
  })
  @HttpCode(HttpStatus.OK)
  async confirmBooking(
    @CurrentUser() user: JwtPayload,
    @Param('booking_id') bookingId: string,
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'bookings', 'update');
    return this.bookingCommandService.updateStatus(
      bookingId,
      user.sub,
      {
        status: 'confirmed' as any,
      },
      idempotencyKey,
    );
  }

  @Post('bookings/:booking_id/reject')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_bookings_reject',
    summary: 'Reject booking',
    description: 'Reject booking with reason',
  })
  @HttpCode(HttpStatus.OK)
  async rejectBooking(
    @CurrentUser() user: JwtPayload,
    @Param('booking_id') bookingId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { reason: string },
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'bookings', 'update');
    return this.bookingCommandService.updateStatus(
      bookingId,
      user.sub,
      {
        status: 'cancelled' as any,
        notes: body.reason,
      },
      idempotencyKey,
    );
  }

  @Get('bookings/:booking_id/chat/messages')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_booking_chat_messages_list',
    summary: 'List booking chat messages',
    description: 'List chat messages for a booking (phone numbers masked)',
  })
  async listBookingChatMessages(
    @CurrentUser() user: JwtPayload,
    @Param('booking_id') bookingId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'bookings', 'read');
    const result = await this.arbChatService.getMessages(bookingId, user.sub, {
      cursor,
      limit: limit || 20,
    });

    const messages = result.items.map((msg: any) => ({
      id: msg.id,
      body: msg.body, // Already masked/decrypted by service
      sender_id: msg.sender_id,
      created_at: msg.created_at.toISOString(),
    }));

    return {
      items: messages,
      next_cursor: result.nextCursor || null,
    };
  }

  @Post('bookings/:booking_id/chat/messages')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_booking_chat_messages_create',
    summary: 'Send booking chat message',
    description: 'Send a chat message for a booking (phone numbers and links masked)',
  })
  @HttpCode(HttpStatus.CREATED)
  async createBookingChatMessage(
    @CurrentUser() user: JwtPayload,
    @Param('booking_id') bookingId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { body: string },
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'bookings', 'update');
    const message = await this.arbChatService.createMessage(
      bookingId,
      user.sub,
      { body: body.body },
      idempotencyKey,
    );

    return {
      id: message.id,
      body: message.body,
      sender_id: message.sender_id,
      created_at: message.created_at.toISOString(),
    };
  }

  // ==================== Finance/Wallet ====================

  @Get('wallet/ledger')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_wallet_ledger',
    summary: 'Get partner ledger view',
    description:
      'Get partner ledger transactions (read-only view from WLT). Returns simplified ledger entries.',
  })
  async getLedger(
    @CurrentUser() user: JwtPayload,
    @Query('service') service?: string,
    @Query('category') category?: string,
    @Query('settlement_status') settlementStatus?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
    @Query('date_from') dateFrom?: string,
    @Query('date_to') dateTo?: string,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'finance', 'read');
    const account = await this.accountService.getAccountByOwnerAndType(
      user.sub,
      AccountType.PARTNER,
    );
    if (!account) {
      return { items: [], next_cursor: null, prev_cursor: null };
    }

    const transactions = await this.balanceService.listTransactions(account.id, {
      ...(cursor ? { cursor } : {}),
      limit: limit ? Math.min(limit, 100) : 20,
      ...(category ? { category: category as any } : {}),
      ...(service ? { serviceRef: service } : {}),
      ...(dateFrom ? { dateFrom: new Date(dateFrom) } : {}),
      ...(dateTo ? { dateTo: new Date(dateTo) } : {}),
    });

    const items = transactions.items.map((tx: any) => ({
      id: tx.id,
      date: tx.createdAt.toISOString(),
      reference: tx.transactionRef,
      description: tx.description || `${tx.category} - ${tx.serviceRef || 'unknown'}`,
      amount: tx.entryType === 'CREDIT' ? tx.amount.toString() : `-${tx.amount}`,
      type: tx.category,
      service: tx.serviceRef,
      coa_code: this.getCoaCode(tx.category, tx.serviceRef),
      settlement_status: null, // TODO: Map from settlement batch
    }));

    return {
      items,
      next_cursor: transactions.nextCursor || null,
      prev_cursor: transactions.prevCursor || null,
    };
  }

  @Get('wallet/settlements')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_wallet_settlements',
    summary: 'List partner settlements',
    description: 'List settlement batches for authenticated partner (read-only).',
  })
  async listSettlements(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'finance', 'read');
    const account = await this.accountService.getAccountByOwnerAndType(
      user.sub,
      AccountType.PARTNER,
    );
    if (!account) {
      return { items: [], next_cursor: null, prev_cursor: null };
    }

    const settlements = await this.settlementService.listBatches({
      ...(status ? { status: status as any } : {}),
      partnerId: user.sub,
      ...(cursor ? { cursor } : {}),
      limit: limit ? Math.min(limit, 100) : 20,
    });

    const items =
      (settlements as any).items?.map((batch: any) => ({
        id: batch.id,
        period_start: batch.period_start?.toISOString().split('T')[0],
        period_end: batch.period_end?.toISOString().split('T')[0],
        total_sales: { amount: '0', currency: 'YER' }, // TODO: Calculate from transactions
        total_commissions: { amount: '0', currency: 'YER' }, // TODO: Calculate from transactions
        net_amount: {
          amount: batch.total_amount?.toString() || '0',
          currency: batch.currency || 'YER',
        },
        status: batch.status,
        bank_reference: null, // No sensitive data per OpenAPI spec
        created_at: batch.created_at?.toISOString(),
      })) || [];

    return {
      items,
      next_cursor: (settlements as any).nextCursor || null,
      prev_cursor: (settlements as any).prevCursor || null,
    };
  }

  @Get('wallet/settlements/:settlement_id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_wallet_settlement_get',
    summary: 'Get settlement details',
    description: 'Get settlement batch details with transaction breakdown',
  })
  async getSettlement(
    @CurrentUser() user: JwtPayload,
    @Param('settlement_id') settlementId: string,
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'finance', 'read');
    const settlement = await this.settlementService.getBatch(settlementId);

    if (!settlement || (settlement as any).partner_id !== user.sub) {
      throw new Error('Settlement not found');
    }

    const transactions = await this.balanceService.listTransactions((settlement as any).account_id, {
      limit: 1000,
    });

    return {
      id: settlement.id,
      period_start: (settlement as any).period_start?.toISOString().split('T')[0],
      period_end: (settlement as any).period_end?.toISOString().split('T')[0],
      total_sales: { amount: '0', currency: 'YER' },
      total_commissions: { amount: '0', currency: 'YER' },
      net_amount: {
        amount: (settlement as any).total_amount?.toString() || '0',
        currency: (settlement as any).currency || 'YER',
      },
      status: (settlement as any).status,
      bank_reference: null,
      transactions: transactions.items.map((tx: any) => ({
        id: tx.id,
        date: tx.createdAt.toISOString(),
        reference: tx.transactionRef,
        description: tx.description || `${tx.category} - ${tx.serviceRef || 'unknown'}`,
        amount: tx.entryType === 'CREDIT' ? tx.amount.toString() : `-${tx.amount}`,
        type: tx.category,
        service: tx.serviceRef,
        coa_code: this.getCoaCode(tx.category, tx.serviceRef),
        settlement_status: null,
      })),
      created_at: (settlement as any).created_at?.toISOString(),
    };
  }

  @Post('wallet/exports')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_wallet_exports',
    summary: 'Export finance report',
    description: 'Export finance report as CSV or PDF.',
  })
  @HttpCode(HttpStatus.ACCEPTED)
  async exportFinanceReport(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body()
    body: {
      period_start: string;
      period_end: string;
      detail_level?: string;
      include_coa?: boolean;
      format: string;
    },
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'finance', 'read');
    const account = await this.accountService.getAccountByOwnerAndType(
      user.sub,
      AccountType.PARTNER,
    );
    if (!account) {
      throw new Error('Partner account not found');
    }

    const exportResult = await this.exportService.exportStatement({
      accountIds: [account.id],
      dateFrom: new Date(body.period_start),
      dateTo: new Date(body.period_end),
      privacyLevel: 'masked',
      userId: user.sub,
      userRole: 'partner',
    });

    return {
      export_id: exportResult.exportId,
      status: 'pending',
      download_url: exportResult.signedUrl,
    };
  }

  @Get('wallet/finance/overview')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_wallet_finance_overview',
    summary: 'Get finance overview',
    description: 'Get finance overview with simplified numbers for partner.',
  })
  async getFinanceOverview(@CurrentUser() user: JwtPayload): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'finance', 'read');
    const account = await this.accountService.getAccountByOwnerAndType(
      user.sub,
      AccountType.PARTNER,
    );
    if (!account) {
      return {
        total_sales: {
          dsh: { amount: '0', currency: 'YER' },
          arb: { amount: '0', currency: 'YER' },
          total: { amount: '0', currency: 'YER' },
        },
        total_commissions: {
          dsh: { amount: '0', currency: 'YER' },
          arb: { amount: '0', currency: 'YER' },
          total: { amount: '0', currency: 'YER' },
        },
        net_payable: { amount: '0', currency: 'YER' },
        pending_balance: { amount: '0', currency: 'YER' },
        next_settlement: null,
      };
    }

    const balance = await this.balanceService.getBalance(account.id);
    const transactions = await this.balanceService.listTransactions(account.id, {
      limit: 100,
    });

    let totalSalesDsh = 0;
    let totalSalesArb = 0;
    let totalCommissionsDsh = 0;
    let totalCommissionsArb = 0;

    transactions.items.forEach((tx: any) => {
      if (tx.serviceRef === 'DSH') {
        if (tx.category === 'sale' && tx.entryType === 'CREDIT') {
          totalSalesDsh += tx.amount;
        } else if (tx.category === 'commission' && tx.entryType === 'DEBIT') {
          totalCommissionsDsh += tx.amount;
        }
      } else if (tx.serviceRef === 'ARB') {
        if (tx.category === 'sale' && tx.entryType === 'CREDIT') {
          totalSalesArb += tx.amount;
        } else if (tx.category === 'commission' && tx.entryType === 'DEBIT') {
          totalCommissionsArb += tx.amount;
        }
      }
    });

    const totalSales = totalSalesDsh + totalSalesArb;
    const totalCommissions = totalCommissionsDsh + totalCommissionsArb;
    const netPayable = totalSales - totalCommissions;

    return {
      total_sales: {
        dsh: { amount: totalSalesDsh.toString(), currency: 'YER' },
        arb: { amount: totalSalesArb.toString(), currency: 'YER' },
        total: { amount: totalSales.toString(), currency: 'YER' },
      },
      total_commissions: {
        dsh: { amount: totalCommissionsDsh.toString(), currency: 'YER' },
        arb: { amount: totalCommissionsArb.toString(), currency: 'YER' },
        total: { amount: totalCommissions.toString(), currency: 'YER' },
      },
      net_payable: { amount: netPayable.toString(), currency: 'YER' },
      pending_balance: { amount: balance.balance.toString(), currency: balance.currency },
      next_settlement: await this.calculateNextSettlementDate(user.sub),
    };
  }

  // ==================== Subscriptions ====================

  @Get('subscriptions/status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_subscriptions_status',
    summary: 'Get subscription status',
    description: 'Get current Partner Pro subscription status and effects',
  })
  async getSubscriptionStatus(@CurrentUser() user: JwtPayload): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'subscription', 'read');
    const status = (await this.subscriptionService.getStatus(user.sub)) as any;
    return {
      plan_code: status.plan_code,
      plan_name: status.plan_name,
      status: status.status,
      start_date:
        status.start_date instanceof Date
          ? status.start_date.toISOString().split('T')[0]
          : status.start_date,
      end_date:
        status.end_date instanceof Date
          ? status.end_date.toISOString().split('T')[0]
          : status.end_date || null,
      commission_effect: status.commission_effect,
    };
  }

  @Get('subscriptions/plans')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_subscriptions_plans',
    summary: 'Get subscription plans',
    description: 'Get available Partner Pro subscription plans',
  })
  async getSubscriptionPlans(): Promise<unknown> {
    const plans = await this.subscriptionService.getPlans();
    return {
      plans: plans.map((plan: any) => ({
        code: plan.code,
        name: plan.name,
        price: plan.price,
        billing_cycle: plan.billing_cycle,
        benefits: plan.benefits,
        commission_discount_pct: plan.commission_discount_pct,
      })),
    };
  }

  @Post('subscriptions/checkout')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_subscriptions_checkout',
    summary: 'Checkout subscription',
    description: 'Request subscription upgrade/downgrade.',
  })
  @HttpCode(HttpStatus.OK)
  async checkoutSubscription(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body()
    body: {
      plan_code: string;
      billing_cycle: 'monthly' | 'quarterly' | 'yearly';
      payment_method?: 'settlement_deduction' | 'wallet_balance';
    },
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'subscription', 'request');
    const status = (await this.subscriptionService.checkout(
      user.sub,
      {
        plan_code: body.plan_code,
        billing_cycle: body.billing_cycle,
        payment_method: body.payment_method || 'settlement_deduction',
      },
      idempotencyKey,
    )) as any;

    return {
      plan_code: status.plan_code,
      plan_name: status.plan_name,
      status: status.status,
      start_date:
        status.start_date instanceof Date
          ? status.start_date.toISOString().split('T')[0]
          : status.start_date,
      end_date:
        status.end_date instanceof Date
          ? status.end_date.toISOString().split('T')[0]
          : status.end_date || null,
      commission_effect: status.commission_effect,
    };
  }

  // ==================== Store Management ====================

  @Post('store/toggle')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_store_toggle',
    summary: 'Toggle store open/close',
    description: 'Toggle store open/close status',
  })
  @HttpCode(HttpStatus.OK)
  async toggleStore(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { is_open: boolean },
  ): Promise<unknown> {
    this.roleService.requirePermission(user.roles || [], 'store', 'toggle');

    const store = await this.dshStoreService.toggleStoreStatus(
      user.sub,
      body.is_open,
      idempotencyKey,
    );

    return {
      is_open: store.is_open,
      updated_at: store.updated_at.toISOString(),
    };
  }

  @Get('branches')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_branches_list',
    summary: 'List partner branches',
    description: 'List partner branches/stores',
  })
  async listBranches(@CurrentUser() user: JwtPayload): Promise<unknown> {
    const branches = await this.partnerBranchRepository.findActiveByPartnerId(user.sub);

    return {
      items: branches.map((branch: any) => ({
        id: branch.id,
        name: branch.name,
        ...(branch.address ? { address: branch.address } : {}),
      })),
    };
  }

  // ==================== Support & Complaints ====================

  @Get('support/tickets')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_support_tickets_list',
    summary: 'List partner support tickets',
    description: 'List support tickets for authenticated partner with filters and cursor pagination',
  })
  async listSupportTickets(
    @CurrentUser() user: JwtPayload,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
  ): Promise<unknown> {
    // TODO: Implement support tickets service integration
    // This should integrate with SND service or a dedicated support service
    return {
      items: [],
      cursor: null,
      has_more: false,
      total: 0,
    };
  }

  @Post('support/tickets')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @HttpCode(HttpStatus.CREATED)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_support_tickets_create',
    summary: 'Create new support ticket',
    description: 'Create a new support ticket for the authenticated partner',
  })
  async createSupportTicket(
    @CurrentUser() user: JwtPayload,
    @Body() body: {
      subject: string;
      category: string;
      priority?: string;
      description: string;
      attachments?: Array<{ filename: string; content_type: string; data: string }>;
    },
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    // TODO: Implement support ticket creation
    // This should integrate with SND service or a dedicated support service
    return {
      ticket_id: 'PLACEHOLDER',
      subject: body.subject,
      category: body.category,
      priority: body.priority || 'medium',
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  @Get('support/tickets/:ticket_id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_support_tickets_get',
    summary: 'Get support ticket details',
    description: 'Get details of a specific support ticket',
  })
  async getSupportTicket(
    @CurrentUser() user: JwtPayload,
    @Param('ticket_id') ticketId: string,
  ): Promise<unknown> {
    // TODO: Implement support ticket retrieval
    // This should integrate with SND service or a dedicated support service
    return {
      ticket_id: ticketId,
      subject: 'PLACEHOLDER',
      category: 'general',
      priority: 'medium',
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  @Patch('support/tickets/:ticket_id')
  @UseGuards(JwtAuthGuard, IdempotencyGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @HttpCode(HttpStatus.OK)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'partner_support_tickets_update',
    summary: 'Update support ticket status',
    description: 'Update status of a support ticket (partner can update to resolved/closed)',
  })
  async updateSupportTicket(
    @CurrentUser() user: JwtPayload,
    @Param('ticket_id') ticketId: string,
    @Body() body: { status: string; notes?: string },
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    // TODO: Implement support ticket update
    // This should integrate with SND service or a dedicated support service
    return {
      ticket_id: ticketId,
      status: body.status,
      updated_at: new Date().toISOString(),
    };
  }

  // ==================== Onboarding & Field Data ====================

  @Get('onboarding-history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_onboarding_history_get',
    summary: 'Get partner onboarding history and field application data',
    description: 'Get complete onboarding history including field application data, approval status, and agent information',
  })
  async getOnboardingHistory(@CurrentUser() user: JwtPayload): Promise<unknown> {
    // TODO: Implement onboarding history retrieval from DSH service
    // This should fetch data from DSH service partner intake records
    // Need to integrate with DSH service to get:
    // - Intake data (legal_name, trade_name, category, address, coordinates, contacts)
    // - Field agent information (field_agent_id, field_agent_name)
    // - Approval status and dates
    // - Site survey data
    // - Readiness checklist

    // For now, return placeholder structure
    return {
      partner_id: user.sub,
      intake_date: new Date().toISOString(),
      field_agent_id: 'PLACEHOLDER',
      field_agent_name: 'PLACEHOLDER',
      intake_data: {
        legal_name: 'PLACEHOLDER',
        trade_name: 'PLACEHOLDER',
        category: 'PLACEHOLDER',
        address: 'PLACEHOLDER',
        latitude: 0,
        longitude: 0,
        contacts: [],
      },
      approval_date: null,
      approval_status: 'pending',
      approved_by: null,
      site_survey_data: {},
      readiness_checklist: {},
    };
  }

  @Get('onboarding-documents')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('partner')
  @ApiOperation({
    operationId: 'partner_onboarding_documents_list',
    summary: 'List onboarding documents from field application',
    description: 'List all documents uploaded during partner onboarding process',
  })
  async listOnboardingDocuments(
    @CurrentUser() user: JwtPayload,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    // TODO: Implement onboarding documents retrieval from DSH service
    // This should fetch documents from DSH service partner documents endpoint
    // Need to integrate with DSH service to get:
    // - Document list with types (kyc, permit, contract, identity, other)
    // - Upload dates and status (pending, approved, rejected)
    // - Download URLs

    // For now, return placeholder structure
    return {
      items: [],
      cursor: null,
      has_more: false,
      total: 0,
    };
  }

  // ==================== Helper Methods ====================

  private async calculateNextSettlementDate(partnerId: string): Promise<{
    date: string;
    amount_estimate: { amount: string; currency: string };
  } | null> {
    const settlements = await this.settlementService.listBatches({
      partnerId,
      limit: 1,
    });

    const lastSettlement = (settlements as any).items?.[0];

    if (!lastSettlement) {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + 7);
      const dateStr = nextDate.toISOString().split('T')[0];
      if (!dateStr) {
        return null;
      }
      return {
        date: dateStr,
        amount_estimate: { amount: '0', currency: 'YER' },
      };
    }

    const lastDate = new Date(lastSettlement.period_end);
    const nextDate = new Date(lastDate);
    nextDate.setDate(nextDate.getDate() + 7);

    const dateStr = nextDate.toISOString().split('T')[0];
    if (!dateStr) {
      return null;
    }

    return {
      date: dateStr,
      amount_estimate: { amount: '0', currency: 'YER' },
    };
  }

  private getCoaCode(category: string, serviceRef?: string): string | null {
    const entryCategory = category as EntryCategory;
    return this.coaMappingService.getCoACode(entryCategory, serviceRef);
  }
}

