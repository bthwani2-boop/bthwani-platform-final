import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { SndRequestRepository } from '../repositories/request.repository';
import { SndCategoryRepository } from '../repositories/category.repository';
import { SndRequestEntity, SndRequestType, SndRequestStatus } from '../../infrastructure/entities/request.entity';
import { CreateRequestDto } from '../dto/requests/create-request.dto';
import { UpdateRequestStatusDto } from '../dto/requests/update-request-status.dto';
import { RoutingEngineService } from './routing-engine.service';
import { SndNotificationAdapter } from '../adapters/notification.adapter';
import { SndAuditLogger } from './audit-logger.service';

@Injectable()
export class SndRequestCommandService {
  constructor(
    private readonly requestRepository: SndRequestRepository,
    private readonly categoryRepository: SndCategoryRepository,
    private readonly routingEngine: RoutingEngineService,
    private readonly notificationAdapter: SndNotificationAdapter,
    private readonly auditLogger: SndAuditLogger,
    private readonly logger: LoggerService,
  ) {}

  async createRequest(
    requesterId: string,
    createDto: CreateRequestDto,
    idempotencyKey: string,
  ): Promise<SndRequestEntity> {
    const existing = await this.requestRepository.findByIdempotencyKey(idempotencyKey);
    if (existing) {
      this.logger.log('Idempotent request creation', {
        idempotencyKey,
        requestId: existing.id,
      });
      return existing;
    }

    if (createDto.category_id) {
      const category = await this.categoryRepository.findOne(createDto.category_id);
      if (!category) {
        throw new NotFoundException({
          type: 'https://errors.bthwani.com/snd/category_not_found',
          title: 'Category Not Found',
          status: 404,
          code: 'SND-404-CATEGORY-NOT-FOUND',
          detail: `Category ${createDto.category_id} not found`,
        });
      }

      if (!category.is_active) {
        throw new BadRequestException({
          type: 'https://errors.bthwani.com/snd/category_inactive',
          title: 'Category Inactive',
          status: 400,
          code: 'SND-400-CATEGORY-INACTIVE',
          detail: 'Category is not active',
        });
      }
    }

    const request = new SndRequestEntity();
    request.requester_id = requesterId;
    request.type = createDto.type;
    if (createDto.category_id !== undefined) {
      request.category_id = createDto.category_id;
    }
    request.title = createDto.title;
    request.description = createDto.description;
    if (createDto.images !== undefined) {
      request.images = createDto.images;
    }
    if (createDto.location !== undefined) {
      request.location = createDto.location;
    }
    if (createDto.address !== undefined) {
      request.address = createDto.address;
    }
    request.status = SndRequestStatus.PENDING;
    request.idempotency_key = idempotencyKey;

    // Validate that only specialized requests are allowed
    if (request.type !== SndRequestType.SPECIALIZED) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/snd/invalid_request_type',
        title: 'Invalid Request Type',
        status: 400,
        code: 'SND-400-INVALID-REQUEST-TYPE',
        detail:
          'Only specialized service requests are supported. Instant help requests have been migrated to DSH Thwani.',
      });
    }

    // Route specialized request
    const routingType = await this.routingEngine.routeRequest(request);
    request.routing_type = routingType;
    if (routingType !== 'manual_queue') {
      request.status = SndRequestStatus.ROUTED;
      request.routed_at = new Date();
    }

    const saved = await this.requestRepository.save(request);

    await this.notificationAdapter.notifyRequestCreated(saved);

    await this.auditLogger.log({
      entityType: 'request',
      entityId: saved.id,
      action: 'create',
      userId: requesterId,
      newValues: {
        type: saved.type,
        status: saved.status,
        category_id: saved.category_id,
      },
    });

    return saved;
  }

  async updateStatus(
    requestId: string,
    userId: string,
    updateDto: UpdateRequestStatusDto,
  ): Promise<SndRequestEntity> {
    const request = await this.requestRepository.findOne(requestId);
    if (!request) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/snd/request_not_found',
        title: 'Request Not Found',
        status: 404,
        code: 'SND-404-REQUEST-NOT-FOUND',
        detail: `Request ${requestId} not found`,
      });
    }

    const isRequester = request.requester_id === userId;
    const isProvider = request.assigned_provider_id === userId;

    if (!isRequester && !isProvider) {
      throw new ForbiddenException({
        type: 'https://errors.bthwani.com/snd/unauthorized',
        title: 'Unauthorized',
        status: 403,
        code: 'SND-403-UNAUTHORIZED',
        detail: 'You are not authorized to update this request',
      });
    }

    const oldStatus = request.status;

    request.status = updateDto.status;

    switch (updateDto.status) {
      case SndRequestStatus.IN_PROGRESS:
        // Only provider can set IN_PROGRESS
        if (!isProvider) {
          throw new ForbiddenException({
            type: 'https://errors.bthwani.com/snd/unauthorized',
            title: 'Unauthorized',
            status: 403,
            code: 'SND-403-UNAUTHORIZED',
            detail: 'Only provider can set request to IN_PROGRESS',
          });
        }
        if (request.status !== SndRequestStatus.ACCEPTED) {
          throw new BadRequestException({
            type: 'https://errors.bthwani.com/snd/invalid_status_transition',
            title: 'Invalid Status Transition',
            status: 400,
            code: 'SND-400-INVALID-STATUS-TRANSITION',
            detail: `Cannot transition from ${request.status} to IN_PROGRESS`,
          });
        }
        request.in_progress_at = new Date();
        break;
      case SndRequestStatus.COMPLETED:
        // Both provider and requester can complete, but with different validations
        if (isProvider) {
          // Provider can complete if request is IN_PROGRESS or ACCEPTED
          if (
            request.status !== SndRequestStatus.IN_PROGRESS &&
            request.status !== SndRequestStatus.ACCEPTED
          ) {
            throw new BadRequestException({
              type: 'https://errors.bthwani.com/snd/invalid_status_transition',
              title: 'Invalid Status Transition',
              status: 400,
              code: 'SND-400-INVALID-STATUS-TRANSITION',
              detail: `Provider cannot complete request from status ${request.status}`,
            });
          }
        } else if (isRequester) {
          // Requester can complete if request is IN_PROGRESS
          if (request.status !== SndRequestStatus.IN_PROGRESS) {
            throw new BadRequestException({
              type: 'https://errors.bthwani.com/snd/invalid_status_transition',
              title: 'Invalid Status Transition',
              status: 400,
              code: 'SND-400-INVALID-STATUS-TRANSITION',
              detail: `Requester cannot complete request from status ${request.status}`,
            });
          }
        } else {
          throw new ForbiddenException({
            type: 'https://errors.bthwani.com/snd/unauthorized',
            title: 'Unauthorized',
            status: 403,
            code: 'SND-403-UNAUTHORIZED',
            detail: 'Only provider or requester can complete request',
          });
        }

        // Payment is handled externally - no validation needed

        request.completed_at = new Date();
        if (request.in_progress_at) {
          const duration = request.completed_at.getTime() - request.in_progress_at.getTime();
          request.resolution_time_minutes = Math.floor(duration / (1000 * 60));
        }
        break;
      case SndRequestStatus.CANCELLED:
        // Both requester and provider can cancel, but with different rules
        if (isRequester) {
          // Requester can cancel if not IN_PROGRESS or COMPLETED
          if (
            request.status === SndRequestStatus.IN_PROGRESS ||
            request.status === SndRequestStatus.COMPLETED
          ) {
            throw new BadRequestException({
              type: 'https://errors.bthwani.com/snd/cannot_cancel',
              title: 'Cannot Cancel',
              status: 400,
              code: 'SND-400-CANNOT-CANCEL',
              detail: 'Cannot cancel request that is IN_PROGRESS or COMPLETED',
            });
          }
        } else if (isProvider) {
          // Provider can cancel if not COMPLETED
          if (request.status === SndRequestStatus.COMPLETED) {
            throw new BadRequestException({
              type: 'https://errors.bthwani.com/snd/cannot_cancel',
              title: 'Cannot Cancel',
              status: 400,
              code: 'SND-400-CANNOT-CANCEL',
              detail: 'Cannot cancel completed request',
            });
          }
        }
        request.cancelled_at = new Date();
        if (updateDto.reason !== undefined) {
          request.cancellation_reason = updateDto.reason;
        }
        break;
      case SndRequestStatus.ESCALATED:
        request.escalated_at = new Date();
        if (updateDto.reason !== undefined) {
          request.escalation_reason = updateDto.reason;
        }
        break;
    }

    const updated = await this.requestRepository.update(request.id, request);

    await this.notificationAdapter.notifyStatusChange(request, oldStatus, updateDto.status);

    await this.auditLogger.log({
      entityType: 'request',
      entityId: requestId,
      action: 'update_status',
      userId,
      oldValues: { status: oldStatus },
      newValues: { status: updateDto.status, reason: updateDto.reason },
    });

    return updated!;
  }

  async acceptRequest(requestId: string, providerId: string): Promise<SndRequestEntity> {
    const request = await this.requestRepository.findOne(requestId);
    if (!request) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/snd/request_not_found',
        title: 'Request Not Found',
        status: 404,
        code: 'SND-404-REQUEST-NOT-FOUND',
        detail: `Request ${requestId} not found`,
      });
    }

    if (request.type !== SndRequestType.SPECIALIZED) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/snd/invalid_request_type',
        title: 'Invalid Request Type',
        status: 400,
        code: 'SND-400-INVALID-REQUEST-TYPE',
        detail: 'Only specialized service requests can be accepted by providers',
      });
    }

    if (request.status !== SndRequestStatus.ROUTED && request.status !== SndRequestStatus.PENDING) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/snd/invalid_status',
        title: 'Invalid Status',
        status: 400,
        code: 'SND-400-INVALID-STATUS',
        detail: `Request cannot be accepted in status ${request.status}`,
      });
    }

    await this.routingEngine.assignProvider(request, providerId);

    request.status = SndRequestStatus.ACCEPTED;
    request.accepted_at = new Date();
    const updated = await this.requestRepository.update(request.id, request);

    await this.notificationAdapter.notifyRequestAccepted(request);

    await this.auditLogger.log({
      entityType: 'request',
      entityId: requestId,
      action: 'accept',
      userId: providerId,
      newValues: { status: request.status, assigned_provider_id: providerId },
    });

    return updated!;
  }
}
