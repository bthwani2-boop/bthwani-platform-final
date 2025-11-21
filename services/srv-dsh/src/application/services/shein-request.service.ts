import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { SheinRequestRepository } from '../../infrastructure/repositories/shein-request.repository';
import {
  SheinRequestEntity,
  SheinRequestStatus,
} from '../../infrastructure/entities/shein-request.entity';
import { LoggerService } from '@core/services/logger.service';

@Injectable()
export class SheinRequestService {
  constructor(
    private readonly repository: SheinRequestRepository,
    private readonly logger: LoggerService,
  ) {}

  async createRequest(
    userId: string,
    payload: {
      sheinProductUrl: string;
      requestedQty: number;
      variantInfo?: { size?: string; color?: string; notes?: string };
      addressSnapshot?: SheinRequestEntity['address_snapshot'];
      region?: string;
      city?: string;
      idempotencyKey?: string;
    },
  ): Promise<SheinRequestEntity> {
    const enabled = (process.env.VAR_SHEIN_ENABLED || 'false').toLowerCase() === 'true';
    if (!enabled) {
      throw new ForbiddenException('Shein requests feature is disabled');
    }

    const allowedDomains = JSON.parse(
      process.env.VAR_SHEIN_ALLOWED_DOMAINS || '["shein.com", "m.shein.com"]',
    ) as string[];
    const url = payload.sheinProductUrl.trim();
    if (!url.startsWith('https://') || !allowedDomains.some((d) => url.includes(d))) {
      throw new BadRequestException('Invalid Shein product URL');
    }

    const idempotencyKey =
      payload.idempotencyKey || `shein:${userId}:${url}:${payload.requestedQty}`;
    const existing = await this.repository.findByIdempotencyKey(idempotencyKey);
    if (existing) {
      this.logger.log('Idempotent Shein request', { idempotencyKey, requestId: existing.id });
      return existing;
    }

    const maxActive = parseInt(process.env.VAR_SHEIN_MAX_ACTIVE_REQUESTS_PER_USER || '5', 10) || 5;
    const activeRequests = await this.repository.findByUserId(userId, undefined, maxActive + 1);
    const pendingCount = activeRequests.filter(
      (r) =>
        r.status === SheinRequestStatus.PENDING_OPS_REVIEW ||
        r.status === SheinRequestStatus.AWAITING_CUSTOMER_CONFIRMATION ||
        r.status === SheinRequestStatus.CONFIRMED_WAITING_PURCHASE,
    ).length;
    if (pendingCount >= maxActive) {
      throw new BadRequestException(
        `Maximum active Shein requests limit reached (${maxActive}). Please wait for existing requests to be processed.`,
      );
    }

    const request = new SheinRequestEntity();
    request.user_id = userId;
    request.shein_product_url = url;
    request.requested_qty = payload.requestedQty || 1;
    request.variant_info = payload.variantInfo;
    request.address_snapshot = payload.addressSnapshot;
    request.region = payload.region;
    request.city = payload.city;
    request.status = SheinRequestStatus.PENDING_OPS_REVIEW;
    request.idempotency_key = idempotencyKey;

    const saved = await this.repository.create(request);
    this.logger.log('Shein request created', {
      requestId: saved.id,
      userId,
      url,
      qty: payload.requestedQty,
    });

    return saved;
  }

  async getUserRequest(userId: string, requestId: string): Promise<SheinRequestEntity> {
    const request = await this.repository.findById(requestId);
    if (!request) {
      throw new NotFoundException(`Shein request ${requestId} not found`);
    }
    if (request.user_id !== userId) {
      throw new NotFoundException(`Shein request ${requestId} not found`);
    }
    return request;
  }

  async listUserRequests(
    userId: string,
    status?: SheinRequestStatus,
    cursor?: string,
    limit = 20,
  ): Promise<{ items: SheinRequestEntity[]; nextCursor?: string }> {
    const requests = await this.repository.findByUserId(userId, status, limit + 1, cursor);
    const hasMore = requests.length > limit;
    const items = hasMore ? requests.slice(0, limit) : requests;
    const nextCursor =
      hasMore && items.length > 0 ? items[items.length - 1]?.created_at.toISOString() : undefined;

    return { items, ...(nextCursor && { nextCursor }) };
  }

  async updateOpsEstimates(
    requestId: string,
    estimates: {
      estimatedPriceYer: number;
      estimatedShippingYer: number;
      serviceFeeYer: number;
      totalEstimatedYer: number;
      notes?: string;
    },
  ): Promise<SheinRequestEntity> {
    const request = await this.repository.findById(requestId);
    if (!request) {
      throw new NotFoundException(`Shein request ${requestId} not found`);
    }

    request.ops_estimated_price_yer = estimates.estimatedPriceYer;
    request.ops_estimated_shipping_yer = estimates.estimatedShippingYer;
    request.ops_service_fee_yer = estimates.serviceFeeYer;
    request.ops_total_estimated_yer = estimates.totalEstimatedYer;
    request.ops_notes = estimates.notes;
    request.status = SheinRequestStatus.AWAITING_CUSTOMER_CONFIRMATION;

    return await this.repository.update(request);
  }

  async confirmByUser(requestId: string, userId: string): Promise<SheinRequestEntity> {
    const request = await this.getUserRequest(userId, requestId);
    if (request.status !== SheinRequestStatus.AWAITING_CUSTOMER_CONFIRMATION) {
      throw new BadRequestException('Request is not awaiting customer confirmation');
    }

    request.confirmed_by_user = true;
    request.confirmed_at = new Date();
    request.status = SheinRequestStatus.CONFIRMED_WAITING_PURCHASE;

    return await this.repository.update(request);
  }

  async cancelByUser(requestId: string, userId: string): Promise<SheinRequestEntity> {
    const request = await this.getUserRequest(userId, requestId);
    if (
      request.status === SheinRequestStatus.DELIVERED ||
      request.status === SheinRequestStatus.CONVERTED_TO_DSH_ORDER
    ) {
      throw new BadRequestException('Cannot cancel request in current status');
    }

    request.status = SheinRequestStatus.CANCELED_BY_USER_BEFORE_PURCHASE;
    return await this.repository.update(request);
  }
}
