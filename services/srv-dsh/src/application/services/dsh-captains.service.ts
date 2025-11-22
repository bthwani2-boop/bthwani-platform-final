import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { OrderRepository } from '../../infrastructure/repositories/order.repository';
import {
  OrderEntity,
  OrderStatus,
  PaymentMethod,
} from '../../infrastructure/entities/order.entity';
import { LoggerService } from '@core/services/logger.service';
import { WltService } from '../../../../../src/shared/services/wlt.service';
import { DSH_CONFIG } from '../../config/dsh.config';

@Injectable()
export class DshCaptainsService {
  private readonly config = DSH_CONFIG;

  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly logger: LoggerService,
    private readonly wltService: WltService,
  ) {}

  /**
   * Get captain profile by ID.
   * Note: Captain entity/repository integration pending - returns basic profile for now.
   */
  async getProfile(captainId: string): Promise<{ id: string; name?: string; status?: string }> {
    // TODO: Fetch from captain entity/repository when available
    // For now, return basic profile structure
    return {
      id: captainId,
      status: 'active',
    };
  }

  async listOrders(
    captainId: string,
    filters: { status?: string; cursor?: string; limit?: number },
  ): Promise<{ items: OrderEntity[]; nextCursor?: string }> {
    const limit = filters.limit || 20;
    const status = filters.status as OrderStatus | undefined;

    let orders: OrderEntity[];
    if (status) {
      orders = await this.orderRepository.findByStatus(status, limit + 1);
      orders = orders.filter((order) => order.captain_id === captainId);
    } else {
      orders = await this.orderRepository.findByStatus(OrderStatus.ASSIGNED, limit + 1);
      orders = orders.filter((order) => order.captain_id === captainId);
    }

    const hasMore = orders.length > limit;
    const items = hasMore ? orders.slice(0, limit) : orders;
    const nextCursor =
      hasMore && items.length > 0 ? items[items.length - 1]?.created_at.toISOString() : undefined;

    return {
      items,
      ...(nextCursor && { nextCursor }),
    };
  }

  async getOrder(captainId: string, orderId: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne(orderId);
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.captain_id !== captainId) {
      throw new ForbiddenException('Order not assigned to this captain');
    }

    return order;
  }

  async acceptOrder(
    captainId: string,
    orderId: string,
    idempotencyKey?: string,
    body?: { estimated_arrival?: string },
  ): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne(orderId);
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.status !== OrderStatus.ASSIGNED) {
      throw new ForbiddenException('Order is not in assigned status');
    }

    if (order.captain_id && order.captain_id !== captainId) {
      throw new ForbiddenException('Order is already assigned to another captain');
    }

    order.captain_id = captainId;
    order.status = OrderStatus.PICKED_UP;
    await this.orderRepository.create(order);

    this.logger.log('Order accepted by captain', {
      captainId,
      orderId,
      previousStatus: OrderStatus.ASSIGNED,
      idempotencyKey,
      body,
    });
    return order;
  }

  async pickupOrder(
    captainId: string,
    orderId: string,
    idempotencyKey?: string,
    body?: { items_verified?: boolean },
  ): Promise<OrderEntity> {
    const order = await this.getOrder(captainId, orderId);

    if (order.status !== OrderStatus.ASSIGNED && order.status !== OrderStatus.READY) {
      throw new ForbiddenException('Order cannot be picked up in current status');
    }

    order.status = OrderStatus.PICKED_UP;
    await this.orderRepository.create(order);

    this.logger.log('Order picked up', {
      captainId,
      orderId,
      previousStatus: order.status,
      idempotencyKey,
      body,
    });
    return order;
  }

  async deliverOrder(
    captainId: string,
    orderId: string,
    deliveryProof: { signature?: string; photo?: string; pod_code?: string },
    idempotencyKey?: string,
  ): Promise<OrderEntity> {
    const order = await this.getOrder(captainId, orderId);

    if (order.status !== OrderStatus.PICKED_UP && order.status !== OrderStatus.IN_TRANSIT) {
      throw new ForbiddenException('Order cannot be delivered in current status');
    }

    order.status = OrderStatus.DELIVERED;
    order.delivered_at = new Date();
    await this.orderRepository.create(order);

    this.logger.log('Order delivered', { captainId, orderId, deliveryProof, idempotencyKey });
    return order;
  }

  /**
   * Apply "change via wallet" for a delivered COD order.
   * Captain has received more cash than the invoice total; the difference is sent to the user's wallet.
   */
  async applyWalletChange(
    captainId: string,
    orderId: string,
    payload: { amountYer: number; reason?: string; idempotencyKey?: string },
  ): Promise<{ order: OrderEntity; transferId: string }> {
    const order = await this.getOrder(captainId, orderId);

    if (order.status !== OrderStatus.DELIVERED) {
      throw new ForbiddenException('Wallet change is only allowed for delivered orders');
    }

    if (order.payment_method !== PaymentMethod.CASH) {
      throw new BadRequestException('Wallet change is only supported for COD (cash) orders');
    }

    if (!order.pricing || !order.pricing.total) {
      throw new BadRequestException('Order pricing is missing for wallet change');
    }

    const changeAmountYer = payload.amountYer;
    if (!Number.isFinite(changeAmountYer) || changeAmountYer <= 0) {
      throw new BadRequestException('Change amount must be a positive number');
    }

    if (!this.config.WALLET_CHANGE_ENABLED) {
      throw new ForbiddenException('Wallet change feature is disabled');
    }

    if (changeAmountYer > this.config.WALLET_CHANGE_MAX_PER_ORDER_YER) {
      throw new BadRequestException(
        `Change amount exceeds per-order limit (${this.config.WALLET_CHANGE_MAX_PER_ORDER_YER} YER).`,
      );
    }

    const currency = order.pricing.total.currency || 'YER';
    const idempotencyKey =
      payload.idempotencyKey || `wallet_change:${order.id}:${order.customer_id}:${changeAmountYer}`;

    const transfer = await this.wltService.createInternalTransfer({
      fromAccountId: captainId,
      toAccountId: order.customer_id,
      amount: changeAmountYer.toString(),
      currency,
      idempotencyKey,
      reason: payload.reason ?? 'DSH COD change via wallet',
      metadata: {
        orderId: order.id,
        captainId,
        changeType: 'COD_CHANGE',
      },
    });

    this.logger.log('Wallet change applied via internal transfer', {
      captainId,
      orderId,
      amountYer: changeAmountYer,
      transferId: transfer.transferId,
    });

    return { order, transferId: transfer.transferId };
  }

  async setAvailability(captainId: string, available: boolean): Promise<{ available: boolean }> {
    // TODO: Implement captain availability update
    this.logger.log('Captain availability updated', { captainId, available });
    return { available };
  }

  async getEarnings(captainId: string): Promise<{ total?: number; period?: string }> {
    // TODO: Implement earnings calculation
    this.logger.log('Captain earnings requested', { captainId });
    return { total: 0, period: 'monthly' };
  }

  async updateLocation(
    captainId: string,
    lat: number,
    lng: number,
    idempotencyKey?: string,
  ): Promise<{ lat: number; lng: number }> {
    // TODO: Implement location update
    this.logger.log('Captain location updated', { captainId, lat, lng, idempotencyKey });
    return { lat, lng };
  }

  async arrivedCustomer(
    captainId: string,
    orderId: string,
    idempotencyKey?: string,
    body?: { lat?: number; lng?: number },
  ): Promise<OrderEntity> {
    const order = await this.getOrder(captainId, orderId);
    // TODO: Update order with arrival info
    this.logger.log('Captain arrived at customer', { captainId, orderId, body, idempotencyKey });
    return order;
  }

  async arrivedStore(
    captainId: string,
    orderId: string,
    idempotencyKey?: string,
    body?: { lat?: number; lng?: number },
  ): Promise<OrderEntity> {
    const order = await this.getOrder(captainId, orderId);
    // TODO: Update order with store arrival info
    this.logger.log('Captain arrived at store', { captainId, orderId, body, idempotencyKey });
    return order;
  }

  async rejectOrder(
    captainId: string,
    orderId: string,
    reason: string,
    idempotencyKey?: string,
  ): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne(orderId);
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }
    // TODO: Implement reject logic
    this.logger.log('Order rejected by captain', { captainId, orderId, reason, idempotencyKey });
    return order;
  }

  async getTimeline(captainId: string, orderId: string): Promise<unknown> {
    const order = await this.getOrder(captainId, orderId);
    // TODO: Return timeline events
    return {
      order_id: orderId,
      events: [],
    };
  }

  async acceptThwaniRequest(
    captainId: string,
    requestId: string,
    idempotencyKey: string,
    body?: unknown,
  ): Promise<unknown> {
    // TODO: Accept thwani request
    this.logger.log('Thwani request accepted', { captainId, requestId, idempotencyKey, body });
    return { acknowledged: true };
  }
}
