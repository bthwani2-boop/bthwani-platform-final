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
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { Roles } from '@core/guards/rbac.guard';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { DshOrdersService } from '../../application/services/dsh-orders.service';
import { DshOrderChatService } from '../../application/services/dsh-order-chat.service';
import { DshOrderNotesService } from '../../application/services/dsh-order-notes.service';

@ApiTags('APP-USER')
@Controller('api/dls/orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Roles('user')
export class DshOrdersApiController {
  constructor(
    private readonly ordersService: DshOrdersService,
    private readonly chatService: DshOrderChatService,
    private readonly notesService: DshOrderNotesService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List user orders with pagination' })
  async listOrders(
    @CurrentUser() user: JwtPayload,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
  ): Promise<unknown> {
    return this.ordersService.listOrders({ cursor, limit, status }, user.sub);
  }

  @Post()
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Create order according to channel and payment' })
  @HttpCode(HttpStatus.CREATED)
  async createOrder(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.ordersService.createOrder(body, idempotencyKey, user.sub);
  }

  @Get(':order_id')
  @ApiOperation({ summary: 'Get order details including state history' })
  async getOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    return this.ordersService.getOrder(orderId, user.sub);
  }

  @Patch(':order_id')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Confirm Dark-Store slot or update order minor fields' })
  @HttpCode(HttpStatus.OK)
  async updateOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.ordersService.updateOrder(orderId, user.sub, body, idempotencyKey);
  }

  @Post(':order_id/cancel')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Cancel order within free window if allowed' })
  @HttpCode(HttpStatus.OK)
  async cancelOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: { reason?: string },
  ): Promise<unknown> {
    return this.ordersService.cancelOrder(orderId, user.sub, body?.reason, idempotencyKey);
  }

  @Get(':order_id/chat/messages')
  @ApiOperation({ summary: 'List chat messages with cursor pagination' })
  async listChatMessages(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    const result = await this.chatService.getMessages(
      orderId,
      user.sub,
      cursor,
      limit ? Math.min(limit, 200) : 20,
    );
    return {
      items: result.items,
      next_cursor: result.nextCursor || null,
    };
  }

  @Post(':order_id/chat/messages')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Send chat message with masking and field encryption' })
  @HttpCode(HttpStatus.OK)
  async sendChatMessage(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { body: string },
  ): Promise<unknown> {
    const message = await this.chatService.createMessage(
      orderId,
      user.sub,
      { body: body.body },
      idempotencyKey,
    );
    return message;
  }

  @Post(':order_id/chat/read-ack')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Acknowledge chat messages as read' })
  @HttpCode(HttpStatus.OK)
  async markChatAsRead(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: { message_ids?: string[] },
  ): Promise<unknown> {
    await this.chatService.markAsRead(orderId, user.sub, body?.message_ids);
    return { acknowledged: true };
  }

  @Get(':order_id/eta')
  @ApiOperation({ summary: 'Get ETA independent of tracking UI' })
  async getEta(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    return this.ordersService.getEta(orderId, user.sub);
  }

  @Post(':order_id/feedback')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Submit feedback for order/store/captain' })
  @HttpCode(HttpStatus.CREATED)
  async submitFeedback(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.ordersService.submitFeedback(orderId, user.sub, body, idempotencyKey);
  }

  @Get(':order_id/notes')
  @ApiOperation({ summary: 'List order notes with pagination' })
  async listNotes(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    const result = await this.notesService.getNotes(
      orderId,
      user.sub,
      cursor,
      limit ? Math.min(limit, 200) : 20,
    );
    return {
      items: result.items,
      next_cursor: result.nextCursor || null,
    };
  }

  @Post(':order_id/notes')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Add short encrypted note to order timeline' })
  @HttpCode(HttpStatus.CREATED)
  async createNote(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { note: string },
  ): Promise<unknown> {
    const note = await this.notesService.createNote(orderId, user.sub, {
      note: body.note,
      note_type: 'customer',
    });
    return note;
  }

  @Post(':order_id/pickup/close')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Close pickup using 6-digit code' })
  @HttpCode(HttpStatus.OK)
  async closePickup(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { code: string },
  ): Promise<unknown> {
    return this.ordersService.closePickup(orderId, user.sub, body.code, idempotencyKey);
  }

  @Post(':order_id/pod/verify')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Verify proof of delivery for platform channel' })
  @HttpCode(HttpStatus.OK)
  async verifyPod(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { pod_code?: string },
  ): Promise<unknown> {
    return this.ordersService.verifyPod(orderId, user.sub, body.pod_code, idempotencyKey);
  }

  @Get(':order_id/receipt')
  @ApiOperation({ summary: 'Get final receipt for the order' })
  async getReceipt(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    return this.ordersService.getReceipt(orderId, user.sub);
  }

  @Post(':order_id/reorder')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Reorder quickly from a previous order' })
  @HttpCode(HttpStatus.CREATED)
  async reorder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: unknown,
  ): Promise<unknown> {
    return this.ordersService.reorder(orderId, user.sub, idempotencyKey, body);
  }

  @Get(':order_id/timeline')
  @ApiOperation({ summary: 'Get order timeline with timestamps and notes' })
  async getTimeline(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    return this.ordersService.getTimeline(orderId, user.sub);
  }

  @Get(':order_id/tracking')
  @ApiOperation({ summary: 'Get delivery tracking info' })
  async getTracking(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    return this.ordersService.getTracking(orderId, user.sub);
  }
}
