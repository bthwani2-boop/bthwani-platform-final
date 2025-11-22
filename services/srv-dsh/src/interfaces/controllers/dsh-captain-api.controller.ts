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
import { DshCaptainsService } from '../../application/services/dsh-captains.service';
import { DshOrderChatService } from '../../application/services/dsh-order-chat.service';

@ApiTags('APP-CAPTAIN')
@Controller('api/dls/captain')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Roles('captain')
export class DshCaptainApiController {
  constructor(
    private readonly captainsService: DshCaptainsService,
    private readonly chatService: DshOrderChatService,
  ) {}

  @Post('availability')
  @ApiOperation({ summary: 'Set captain availability status' })
  @HttpCode(HttpStatus.OK)
  async setAvailability(
    @CurrentUser() user: JwtPayload,
    @Body() body: { available: boolean },
  ): Promise<unknown> {
    return this.captainsService.setAvailability(user.sub, body.available);
  }

  @Get('earnings')
  @ApiOperation({ summary: 'Get captain earnings summary' })
  async getEarnings(@CurrentUser() user: JwtPayload): Promise<unknown> {
    return this.captainsService.getEarnings(user.sub);
  }

  @Post('location')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Update captain location' })
  @HttpCode(HttpStatus.OK)
  async updateLocation(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { lat: number; lng: number },
  ): Promise<unknown> {
    return this.captainsService.updateLocation(user.sub, body.lat, body.lng, idempotencyKey);
  }

  @Get('orders')
  @ApiOperation({ summary: 'List assigned/available orders for captain (cursor/limit)' })
  async listOrders(
    @CurrentUser() user: JwtPayload,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ): Promise<unknown> {
    const filters: { cursor?: string; limit?: number } = {};
    if (cursor) filters.cursor = cursor;
    if (limit) filters.limit = limit;
    return this.captainsService.listOrders(user.sub, filters);
  }

  @Get('orders/:order_id')
  @ApiOperation({ summary: 'Get order details and current state' })
  async getOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    return this.captainsService.getOrder(user.sub, orderId);
  }

  @Post('orders/:order_id/accept')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Accept an available order' })
  @HttpCode(HttpStatus.OK)
  async acceptOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: { estimated_arrival?: string },
  ): Promise<unknown> {
    return this.captainsService.acceptOrder(user.sub, orderId, idempotencyKey, body);
  }

  async rejectOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { reason: string },
  ): Promise<unknown> {
    return this.captainsService.rejectOrder(user.sub, orderId, body.reason, idempotencyKey);
  }

  @Post('orders/:order_id/arrived-customer')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Mark arrived at customer location' })
  @HttpCode(HttpStatus.OK)
  async arrivedCustomer(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: { lat?: number; lng?: number },
  ): Promise<unknown> {
    return this.captainsService.arrivedCustomer(user.sub, orderId, idempotencyKey, body);
  }

  @Post('orders/:order_id/arrived-store')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Mark arrived at store' })
  @HttpCode(HttpStatus.OK)
  async arrivedStore(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: { lat?: number; lng?: number },
  ): Promise<unknown> {
    return this.captainsService.arrivedStore(user.sub, orderId, idempotencyKey, body);
  }

  @Get('orders/:order_id/chat/messages')
  @ApiOperation({ summary: 'Chat history with masking and pagination' })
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
      items: result.items.map((msg) => ({
        id: msg.id,
        body: msg.body,
        sender_id: msg.sender_id,
        created_at: msg.created_at.toISOString(),
        is_read: msg.is_read,
      })),
      next_cursor: result.nextCursor || null,
    };
  }

  @Post('orders/:order_id/chat/messages')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Send chat message with phone/links masking' })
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
    return {
      id: message.id,
      body: message.body,
      sender_id: message.sender_id,
      created_at: message.created_at.toISOString(),
    };
  }

  @Post('orders/:order_id/chat/read-ack')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Mark chat messages as read' })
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

  @Post('orders/:order_id/delivered')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Close order with PoD code when required' })
  @HttpCode(HttpStatus.OK)
  async deliveredOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: { pod_code?: string; signature?: string; photo?: string },
  ): Promise<unknown> {
    return this.captainsService.deliverOrder(user.sub, orderId, { ...body }, idempotencyKey);
  }

  @Post('orders/:order_id/picked-up')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Confirm items picked up' })
  @HttpCode(HttpStatus.OK)
  async pickedUpOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body?: { items_verified?: boolean },
  ): Promise<unknown> {
    return this.captainsService.pickupOrder(user.sub, orderId, idempotencyKey, body);
  }

  @Post('orders/:order_id/reject')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({ summary: 'Reject an offered order' })
  @HttpCode(HttpStatus.OK)
  async rejectOrder(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: { reason: string },
  ): Promise<unknown> {
    return this.captainsService.rejectOrder(user.sub, orderId, body.reason, idempotencyKey);
  }

  @Get('orders/:order_id/timeline')
  @ApiOperation({ summary: 'View order event timeline' })
  async getTimeline(
    @CurrentUser() user: JwtPayload,
    @Param('order_id') orderId: string,
  ): Promise<unknown> {
    return this.captainsService.getTimeline(user.sub, orderId);
  }
}
