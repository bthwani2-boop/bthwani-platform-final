import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { OrderRepository } from '../repositories/order.repository';
import { OrderEntity, OrderStatus, PaymentMethod } from '../entities/order.entity';
import { LoggerService } from '../../../core/services/logger.service';
import { WltService } from '../../../shared/services/wlt.service';

@Injectable()
export class DshCaptainsService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly logger: LoggerService,
    private readonly wltService: WltService,
  ) {}

  async getProfile(captainId: string): Promise<{ id: string; name?: string; status?: string }> {
    // TODO: Fetch from captain entity/repository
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

  async acceptOrder(captainId: string, orderId: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne(orderId);
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.status !== OrderStatus.ASSIGNED) {
      throw new ForbiddenException('Order is not in assigned status');
    }

    order.captain_id = captainId;
    order.status = OrderStatus.PICKED_UP;
    await this.orderRepository.create(order);

    this.logger.log('Order accepted by captain', { captainId, orderId });
    return order;
  }

  async pickupOrder(captainId: string, orderId: string): Promise<OrderEntity> {
    const order = await this.getOrder(captainId, orderId);

    if (order.status !== OrderStatus.ASSIGNED && order.status !== OrderStatus.READY) {
      throw new ForbiddenException('Order cannot be picked up in current status');
    }

    order.status = OrderStatus.PICKED_UP;
    await this.orderRepository.create(order);

    this.logger.log('Order picked up', { captainId, orderId });
    return order;
  }

  async deliverOrder(
    captainId: string,
    orderId: string,
    deliveryProof: { signature?: string; photo?: string },
  ): Promise<OrderEntity> {
    const order = await this.getOrder(captainId, orderId);

    if (order.status !== OrderStatus.PICKED_UP && order.status !== OrderStatus.IN_TRANSIT) {
      throw new ForbiddenException('Order cannot be delivered in current status');
    }

    order.status = OrderStatus.DELIVERED;
    order.delivered_at = new Date();
    await this.orderRepository.create(order);

    this.logger.log('Order delivered', { captainId, orderId, deliveryProof });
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

    // Enforce per-order limit using runtime-like env var with safe default
    const perOrderLimit =
      parseInt(process.env.VAR_DSH_WALLET_CHANGE_MAX_PER_ORDER_YER || '1000', 10) || 1000;
    if (changeAmountYer > perOrderLimit) {
      throw new BadRequestException(
        `Change amount exceeds per-order limit (${perOrderLimit} YER).`,
      );
    }

    const enabled = (process.env.VAR_DSH_WALLET_CHANGE_ENABLED || 'false').toLowerCase() === 'true';
    if (!enabled) {
      throw new ForbiddenException('Wallet change feature is disabled');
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
}
