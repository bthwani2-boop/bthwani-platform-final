import {
  Controller,
  Get,
  Post,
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
import { DshPartnersService } from '../../application/services/dsh-partners.service';
import { DshOrderChatService } from '../../application/services/dsh-order-chat.service';
import { DshOrderNotesService } from '../../application/services/dsh-order-notes.service';

@ApiTags('APP-PARTNER')
@Controller('api/dls/partner/orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Roles('partner')
export class DshPartnerOrdersApiController {
  constructor(
    private readonly partnersService: DshPartnersService,
    private readonly chatService: DshOrderChatService,
    private readonly notesService: DshOrderNotesService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List partner orders with cursor/limit and filters' })
  async listOrders(
    @CurrentUser() user: JwtPayload,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
  ): Promise<unknown> {
    const filters: { status?: string; cursor?: string; limit?: number } = {};
    if (status) filters.status = status;
    if (cursor) filters.cursor = cursor;
    if (limit) filters.limit = limit;
    return this.partnersService.listOrders(user.sub, filters);
  }

  @Get(':order_id')
  @ApiOperation({ summary: 'Get order details including items and timeline pointer' })
  async getOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    return this.partnersService.getOrder(user.sub, orderId);
  }

  @Post(':order_id/accept')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Accept order for fulfillment (partner or pickup modes)' })
  @HttpCode(HttpStatus.OK)
  async acceptOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    return this.partnersService.acceptOrder(user.sub, orderId, idempotencyKey);
  }

  @Get(':order_id/chat/messages')
  @ApiOperation({ summary: 'List chat messages with pagination' })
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
  @ApiOperation({ summary: 'Send chat message with masking and AES-GCM field encryption' })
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
  @ApiOperation({ summary: 'Acknowledge chat read status' })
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

  @Post(':order_id/handoff')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    summary: 'Confirm handoff to platform captain with PoD token scan if applicable',
  })
  @HttpCode(HttpStatus.OK)
  async handoffOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: unknown,
  ): Promise<unknown> {
    return this.partnersService.handoffOrder(user.sub, orderId, idempotencyKey);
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
  @ApiOperation({
    summary: 'Create encrypted short note visible to staff and user as policy allows',
  })
  @HttpCode(HttpStatus.CREATED)
  async createNote(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { note: string },
  ): Promise<unknown> {
    const note = await this.notesService.createNote(orderId, user.sub, {
      note: body.note,
      note_type: 'internal',
    });
    return note;
  }

  @Post(':order_id/pickup/close')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Close pickup by verifying 6-digit code from customer' })
  @HttpCode(HttpStatus.OK)
  async closePickup(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { code: string },
  ): Promise<unknown> {
    return this.partnersService.closePickup(user.sub, orderId, body.code, idempotencyKey);
  }

  @Post(':order_id/ready')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Mark order as ready for pickup/hand-off' })
  @HttpCode(HttpStatus.OK)
  async markReady(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
  ): Promise<unknown> {
    return this.partnersService.markReady(user.sub, orderId, idempotencyKey);
  }

  @Post(':order_id/receipt/issue')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Issue final receipt payload after fulfillment review' })
  @HttpCode(HttpStatus.OK)
  async issueReceipt(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: unknown,
  ): Promise<unknown> {
    return this.partnersService.issueReceipt(user.sub, orderId, idempotencyKey, body);
  }

  @Post(':order_id/reject')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Reject order with a standard reason catalog' })
  @HttpCode(HttpStatus.OK)
  async rejectOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { reason: string },
  ): Promise<unknown> {
    return this.partnersService.rejectOrder(user.sub, orderId, idempotencyKey, body.reason);
  }

  @Get(':order_id/timeline')
  @ApiOperation({ summary: 'View order timeline for auditing' })
  async getTimeline(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    return this.partnersService.getTimeline(user.sub, orderId);
  }
}
