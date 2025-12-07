import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateOrderDto } from '../../interfaces/dto/create-order.dto';
import { ListOrdersDto } from '../../interfaces/dto/list-orders.dto';
import { OrderRepository } from '../../infrastructure/repositories/order.repository';
import {
  OrderEntity,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../../infrastructure/entities/order.entity';
import { WltService } from '../../../../../src/shared/services/wlt.service';
import { PricingService } from '../../../../../src/shared/services/pricing.service';
import { CatalogService } from '../../../../../src/shared/services/catalog.service';
import { LoggerService } from '@core/services/logger.service';
import { DshIncentivesService } from './dsh-incentives.service';
import { IncentivesCalculationContext } from '../../domain/incentives.types';
import { MetricsService } from '../../infrastructure/services/metrics.service';
import { CacheService } from '../../infrastructure/services/cache.service';
import { SubscriptionService } from './subscription.service';
import { FamilyService } from './family.service';
import { RewardsService } from './rewards.service';

// Performance monitoring decorator
function MeasurePerformance(operation: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const startTime = Date.now();
      let success = true;
      let errorType: string | undefined;

      try {
        const result = await method.apply(this, args);
        return result;
      } catch (error) {
        success = false;
        errorType = error.constructor.name;
        throw error;
      } finally {
        const duration = Date.now() - startTime;

        if (this.metricsService) {
          this.metricsService.recordPerformanceMetric({
            operation,
            duration,
            success,
            errorType,
          });
        }
      }
    };

    return descriptor;
  };
}

type OrderPricing = NonNullable<OrderEntity['pricing']>;
type PricingAdjustmentRecord =
  NonNullable<OrderPricing['adjustments']> extends Array<infer R> ? R : never;

@Injectable()
export class DshOrdersService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly wltService: WltService,
    private readonly pricingService: PricingService,
    private readonly catalogService: CatalogService,
    private readonly incentivesService: DshIncentivesService,
    private readonly subscriptionService: SubscriptionService,
    private readonly familyService: FamilyService,
    private readonly rewardsService: RewardsService,
    private readonly logger: LoggerService,
    private readonly metricsService: MetricsService,
    private readonly cacheService: CacheService,
  ) {}

  @MeasurePerformance('createOrder')
  async createOrder(
    createOrderDto: CreateOrderDto,
    idempotencyKey: string,
    customerId: string,
  ): Promise<OrderEntity> {
    // Check idempotency
    const existingOrder = await this.orderRepository.findByIdempotencyKey(idempotencyKey);
    if (existingOrder) {
      this.logger.log('Idempotent order creation request', {
        idempotencyKey,
        orderId: existingOrder.id,
      });
      return existingOrder;
    }

    // Validate products exist in catalog
    const skus = createOrderDto.items.map((item) => item.sku);
    const validation = await this.catalogService.validateProducts(skus);
    if (validation.invalid.length > 0) {
      throw new ConflictException(
        `Invalid or unavailable products: ${validation.invalid.join(', ')}`,
      );
    }

    // Calculate pricing using pricing service
    const pricingRequest: {
      items: Array<{ sku: string; quantity: number }>;
      deliveryAddress?: { location?: { lat: number; lon: number } };
    } = {
      items: createOrderDto.items.map((item) => ({ sku: item.sku, quantity: item.quantity })),
    };
    if (createOrderDto.delivery_address?.location) {
      pricingRequest.deliveryAddress = {
        location: createOrderDto.delivery_address.location,
      };
    }
    const pricing = await this.pricingService.calculatePricing(pricingRequest);
    const baseSubtotal = this.toMinorUnits(pricing.subtotal.amount);
    const baseDeliveryFee = this.toMinorUnits(pricing.deliveryFee.amount);

    // Get user subscription information
    const userSubscription = await this.subscriptionService.getUserSubscription(customerId);
    const userSubscriptionTier = userSubscription?.tier || 'basic';
    const familyId = userSubscription?.familyId;

    const incentivesContext: IncentivesCalculationContext = {
      baseSubtotalYer: baseSubtotal,
      baseDeliveryFeeYer: baseDeliveryFee,
      ...(createOrderDto.delivery_address?.city && { city: createOrderDto.delivery_address.city }),
      ...(createOrderDto.primary_category && { primaryCategory: createOrderDto.primary_category }),
      ...(createOrderDto.subscription_plan_id && {
        subscriptionPlanId: createOrderDto.subscription_plan_id,
      }),
      userSubscriptionTier,
      ...(familyId && { familyId }),
      ...(createOrderDto.coupon_code && { couponCode: createOrderDto.coupon_code }),
      ...(typeof createOrderDto.redeem_points === 'number' && {
        pointsToRedeem: createOrderDto.redeem_points,
      }),
      ...(createOrderDto.family_points_to_redeem && {
        familyPointsToRedeem: createOrderDto.family_points_to_redeem,
      }),
      ...(createOrderDto.user_type && { userType: createOrderDto.user_type }),
    };

    const incentivesResult = this.incentivesService.applyIncentives(incentivesContext);
    const currency = pricing.total.currency || 'YER';
    const totalAmountAfterIncentives = incentivesResult.totalYer.toString();

    // Create order entity
    const order = new OrderEntity();
    order.customer_id = customerId;
    order.items = createOrderDto.items.map((item) => {
      const mappedItem: {
        sku: string;
        name?: string;
        quantity: number;
        unit_price?: { amount: string; currency: string };
        addons?: string[];
        notes?: string;
      } = {
        sku: item.sku,
        quantity: item.quantity,
      };
      if (item.name) {
        mappedItem.name = item.name;
      }
      if (item.unit_price) {
        mappedItem.unit_price = {
          amount: item.unit_price.amount,
          currency: item.unit_price.currency || 'YER',
        };
      }
      if (item.addons) {
        mappedItem.addons = item.addons;
      }
      if (item.notes) {
        mappedItem.notes = item.notes;
      }
      return mappedItem;
    });
    if (createOrderDto.delivery_address) {
      order.delivery_address = createOrderDto.delivery_address;
    }
    if (createOrderDto.slot_id) {
      order.slot_id = createOrderDto.slot_id;
    }
    order.payment_method = (createOrderDto.payment_method as PaymentMethod) || PaymentMethod.WALLET;
    order.payment_status = PaymentStatus.PENDING;
    order.status = OrderStatus.PENDING;
    const pricingPayload: OrderPricing = {
      subtotal: {
        amount: incentivesResult.subtotalYer.toString(),
        currency,
      },
      delivery_fee: {
        amount: incentivesResult.deliveryFeeYer.toString(),
        currency,
      },
      total: {
        amount: totalAmountAfterIncentives,
        currency,
      },
      adjustments: incentivesResult.adjustments.map((adjustment) => {
        const record: PricingAdjustmentRecord = {
          id: adjustment.id,
          label: adjustment.label,
          source: adjustment.source,
          target: adjustment.target,
          mode: adjustment.mode,
          amount: {
            amount: adjustment.amountYer.toString(),
            currency,
          },
        };
        if (adjustment.metadata) {
          record.metadata = adjustment.metadata;
        }
        return record;
      }),
    };
    if (pricing.tax) {
      pricingPayload.tax = pricing.tax;
    }
    if (pricing.breakdown) {
      pricingPayload.breakdown = pricing.breakdown;
    }
    if (incentivesResult.guardrailViolations?.length) {
      pricingPayload.guardrail_violations = incentivesResult.guardrailViolations;
    }
    if (createOrderDto.subscription_plan_id) {
      pricingPayload.subscription_plan_id = createOrderDto.subscription_plan_id;
    }
    const couponCodeToPersist = incentivesResult.appliedCouponCode ?? createOrderDto.coupon_code;
    if (couponCodeToPersist) {
      pricingPayload.coupon_code = couponCodeToPersist;
    }
    if (incentivesResult.pointsRedeemed && incentivesResult.pointsRedeemed > 0) {
      pricingPayload.points_redeemed = incentivesResult.pointsRedeemed;
    }
    order.pricing = pricingPayload;
    if (createOrderDto.notes) {
      order.notes = createOrderDto.notes;
    }
    order.idempotency_key = idempotencyKey;

    // Authorize payment if using wallet
    if (order.payment_method === PaymentMethod.WALLET) {
      try {
        const paymentResponse = await this.wltService.authorizePayment({
          amount: totalAmountAfterIncentives,
          currency,
          orderId: order.id,
          customerId,
          idempotencyKey,
        });

        if (paymentResponse.status === 'authorized') {
          order.payment_status = PaymentStatus.AUTHORIZED;
        } else {
          throw new ConflictException('Payment authorization failed');
        }
      } catch (error) {
        this.logger.error(
          'Payment authorization failed',
          error instanceof Error ? error.stack : String(error),
          {
            orderId: order.id,
            customerId,
          },
        );
        throw new ConflictException('Payment authorization failed');
      }
    }

    // Save order
    const savedOrder = await this.orderRepository.create(order);
    this.logger.log('Order created', {
      orderId: savedOrder.id,
      customerId,
      total: totalAmountAfterIncentives,
    });

    // Earn points for the order (async - don't block order creation)
    this.earnPointsForOrder(savedOrder, incentivesContext).catch((error) => {
      this.logger.error('Failed to earn points for order', error, {
        orderId: savedOrder.id,
        customerId,
      });
    });

    return savedOrder;
  }

  @MeasurePerformance('getOrder')
  async getOrder(orderId: string, customerId?: string): Promise<OrderEntity> {
    // Try cache first
    const cacheKey = `order:${orderId}`;
    const cached = await this.cacheService.get<OrderEntity>(cacheKey);
    if (cached) {
      // Still need RBAC check even for cached data
      if (customerId && cached.customer_id !== customerId) {
        throw new NotFoundException(`Order ${orderId} not found`);
      }
      return cached;
    }

    const order = await this.orderRepository.findOne(orderId);
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    // RBAC check: customer can only see their own orders
    if (customerId && order.customer_id !== customerId) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    // Cache for 5 minutes
    await this.cacheService.set(cacheKey, order, { ttl: 300 });

    return order;
  }

  async listOrders(
    query: ListOrdersDto,
    customerId?: string,
  ): Promise<{
    items: OrderEntity[];
    nextCursor?: string;
    prevCursor?: string;
  }> {
    const limit = query.limit || 20;

    if (customerId) {
      // User listing: filter by customer ID
      const orders = await this.orderRepository.findByCustomerId(
        customerId,
        query.cursor,
        limit + 1,
      );

      const hasMore = orders.length > limit;
      const items = hasMore ? orders.slice(0, limit) : orders;
      const nextCursor =
        hasMore && items.length > 0 ? items[items.length - 1]?.created_at.toISOString() : undefined;

      return {
        items,
        ...(nextCursor && { nextCursor }),
      };
    }

    // Admin/partner listing with filters
    const orders = await this.orderRepository.findWithFilters(
      {
        status: query.status,
        vendor_id: query.vendor_id,
        type: query.type,
        date_from: query.date_from ? new Date(query.date_from) : undefined,
        date_to: query.date_to ? new Date(query.date_to) : undefined,
      },
      {
        cursor: query.cursor,
        limit: limit + 1,
        sort_by: query.sort_by || 'created_at',
        sort_order: query.sort_order || 'DESC',
      },
    );

    const hasMore = orders.length > limit;
    const items = hasMore ? orders.slice(0, limit) : orders;
    const nextCursor =
      hasMore && items.length > 0 ? items[items.length - 1]?.created_at.toISOString() : undefined;

    return {
      items,
      ...(nextCursor && { nextCursor }),
    };
  }

  async updateOrder(
    orderId: string,
    customerId: string,
    body: unknown,
    idempotencyKey?: string,
  ): Promise<OrderEntity> {
    const order = await this.getOrder(orderId, customerId);

    // Check idempotency if key provided
    if (idempotencyKey) {
      const existing = await this.orderRepository.findByIdempotencyKey(idempotencyKey);
      if (existing && existing.id !== orderId) {
        throw new ConflictException({
          type: 'https://errors.bthwani.com/dsh/idempotency_conflict',
          title: 'Idempotency Key Conflict',
          status: 409,
          code: 'DSH-409-IDEMPOTENCY-CONFLICT',
          detail: `Idempotency key already used for order ${existing.id}`,
        });
      }
      // If same order, return existing (idempotent)
      if (existing && existing.id === orderId) {
        this.logger.log('Idempotent update request', { orderId, idempotencyKey });
        return existing;
      }
    }

    // Validate order can be updated (not delivered, cancelled, or disputed)
    if (
      order.status === OrderStatus.DELIVERED ||
      order.status === OrderStatus.CANCELLED ||
      order.status === OrderStatus.DISPUTED
    ) {
      throw new ConflictException({
        type: 'https://errors.bthwani.com/dsh/order_not_updatable',
        title: 'Order Not Updatable',
        status: 409,
        code: 'DSH-409-ORDER-NOT-UPDATABLE',
        detail: `Order ${orderId} cannot be updated in status ${order.status}`,
      });
    }

    // Update allowed fields from body
    const updateBody = body as Record<string, unknown>;

    // Update notes if provided
    if (updateBody.notes !== undefined && typeof updateBody.notes === 'string') {
      order.notes = updateBody.notes;
    }

    // Update delivery address if provided (only if order not yet assigned)
    if (updateBody.delivery_address && order.status === OrderStatus.PENDING) {
      order.delivery_address = updateBody.delivery_address as typeof order.delivery_address;
    }

    // Update slot_id if provided (only if order not yet assigned)
    if (updateBody.slot_id && order.status === OrderStatus.PENDING) {
      order.slot_id = updateBody.slot_id as string;
    }

    // Set idempotency key if provided
    if (idempotencyKey) {
      order.idempotency_key = idempotencyKey;
    }

    // Save updated order
    const updatedOrder = await this.orderRepository.create(order);

    this.logger.log('Order updated', {
      orderId,
      customerId,
      idempotencyKey,
      updatedFields: Object.keys(updateBody),
    });

    return updatedOrder;
  }

  async cancelOrder(
    orderId: string,
    customerId: string,
    reason?: string,
    idempotencyKey?: string,
  ): Promise<OrderEntity> {
    const order = await this.getOrder(orderId, customerId);
    // TODO: Implement cancel logic with validation
    this.logger.log('Order cancellation requested', {
      orderId,
      customerId,
      reason,
      idempotencyKey,
    });
    return order;
  }

  async getEta(orderId: string, customerId: string): Promise<{ eta?: string; status?: string }> {
    const order = await this.getOrder(orderId, customerId);
    // TODO: Calculate ETA based on order status and location
    return { eta: undefined, status: order.status };
  }

  async submitFeedback(
    orderId: string,
    customerId: string,
    body: unknown,
    idempotencyKey?: string,
  ): Promise<unknown> {
    await this.getOrder(orderId, customerId);
    // TODO: Save feedback
    this.logger.log('Feedback submitted', { orderId, customerId, body, idempotencyKey });
    return { acknowledged: true };
  }

  async closePickup(
    orderId: string,
    customerId: string,
    code: string,
    idempotencyKey?: string,
  ): Promise<OrderEntity> {
    const order = await this.getOrder(orderId, customerId);
    // TODO: Verify code and close pickup
    this.logger.log('Pickup close requested', { orderId, customerId, code, idempotencyKey });
    return order;
  }

  async verifyPod(
    orderId: string,
    customerId: string,
    podCode?: string,
    idempotencyKey?: string,
  ): Promise<OrderEntity> {
    const order = await this.getOrder(orderId, customerId);
    // TODO: Verify PoD code
    this.logger.log('PoD verification requested', { orderId, customerId, podCode, idempotencyKey });
    return order;
  }

  async getReceipt(orderId: string, customerId: string): Promise<unknown> {
    const order = await this.getOrder(orderId, customerId);
    // TODO: Generate receipt
    return {
      order_id: orderId,
      receipt_data: {},
    };
  }

  async reorder(
    orderId: string,
    customerId: string,
    idempotencyKey: string,
    body?: unknown,
  ): Promise<OrderEntity> {
    const originalOrder = await this.getOrder(orderId, customerId);
    // TODO: Create new order from original
    this.logger.log('Reorder requested', { orderId, customerId, idempotencyKey, body });
    return originalOrder;
  }

  async getTimeline(orderId: string, customerId: string): Promise<unknown> {
    const order = await this.getOrder(orderId, customerId);
    // TODO: Return timeline events
    return {
      order_id: orderId,
      events: [],
    };
  }

  async getTracking(orderId: string, customerId: string): Promise<unknown> {
    const order = await this.getOrder(orderId, customerId);
    // TODO: Return tracking info
    return {
      order_id: orderId,
      status: order.status,
      tracking_data: {},
    };
  }

  /**
   * Calculate Order Metrics
   *
   * Calculates order counts by status for dashboard/metrics endpoints.
   * Can be called at runtime (real-time) or cached for daily aggregation.
   */
  async calculateOrderMetrics(): Promise<{
    new: number;
    accepted: number;
    arrived: number;
    on_the_way: number;
    delivered: number;
    canceled: number;
    total: number;
  }> {
    const startTime = Date.now();

    try {
      // Get counts by status (using repository methods)
      // Note: Using large limit (10000) to get all orders, but in production should use COUNT queries
      const [newOrders, acceptedOrders, arrivedOrders, onTheWayOrders, deliveredOrders, canceledOrders] =
        await Promise.all([
          this.orderRepository.findByStatus(OrderStatus.PENDING, 10000),
          this.orderRepository.findByStatus(OrderStatus.CONFIRMED, 10000),
          this.orderRepository.findByStatus(OrderStatus.READY, 10000),
          this.orderRepository.findByStatus(OrderStatus.IN_TRANSIT, 10000),
          this.orderRepository.findByStatus(OrderStatus.DELIVERED, 10000),
          this.orderRepository.findByStatus(OrderStatus.CANCELLED, 10000),
        ]);

      const newCount = newOrders.length;
      const acceptedCount = acceptedOrders.length;
      const arrivedCount = arrivedOrders.length;
      const onTheWayCount = onTheWayOrders.length;
      const deliveredCount = deliveredOrders.length;
      const canceledCount = canceledOrders.length;

      const total = newCount + acceptedCount + arrivedCount + onTheWayCount + deliveredCount + canceledCount;

      const duration = Date.now() - startTime;
      this.logger.log('Order metrics calculated', {
        duration,
        metrics: {
          new: newCount,
          accepted: acceptedCount,
          arrived: arrivedCount,
          on_the_way: onTheWayCount,
          delivered: deliveredCount,
          canceled: canceledCount,
          total,
        },
      });

      return {
        new: newCount,
        accepted: acceptedCount,
        arrived: arrivedCount,
        on_the_way: onTheWayCount,
        delivered: deliveredCount,
        canceled: canceledCount,
        total,
      };
    } catch (error) {
      this.logger.error(
        'Failed to calculate order metrics',
        error instanceof Error ? error.stack : String(error),
      );
      // Return zero metrics on error
      return {
        new: 0,
        accepted: 0,
        arrived: 0,
        on_the_way: 0,
        delivered: 0,
        canceled: 0,
        total: 0,
      };
    }
  }

  private toMinorUnits(amount: string): number {
    const parsed = Number(amount);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  private async earnPointsForOrder(
    order: OrderEntity,
    incentivesContext: IncentivesCalculationContext,
  ): Promise<void> {
    try {
      const orderTotal = this.toMinorUnits(order.total_amount_yer || '0');

      // Only earn points if order total is positive
      if (orderTotal <= 0) {
        return;
      }

      // Determine tier for points calculation
      const tier = incentivesContext.userSubscriptionTier || 'basic';

      await this.rewardsService.earnPoints(
        order.customer_id,
        order.id,
        orderTotal,
        'order_completion',
      );

      this.logger.log('Points earned for order', {
        orderId: order.id,
        customerId: order.customer_id,
        tier,
        orderTotal,
      });
    } catch (error) {
      this.logger.error('Failed to earn points for order', error, {
        orderId: order.id,
        customerId: order.customer_id,
      });
      // Don't throw - points earning failure shouldn't block order creation
    }
  }
}
