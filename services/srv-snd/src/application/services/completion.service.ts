import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { SndRequestRepository } from '../../infrastructure/repositories/request.repository';
import { SndRequestEntity, SndRequestStatus } from '../../infrastructure/entities/request.entity';
import { SndNotificationAdapter } from '../../infrastructure/adapters/notification.adapter';
import { SndAuditLogger } from './audit-logger.service';
import { LoggerService } from '@core/services/logger.service';

@Injectable()
export class SndCompletionService {
  constructor(
    private readonly requestRepository: SndRequestRepository,
    private readonly notificationAdapter: SndNotificationAdapter,
    private readonly auditLogger: SndAuditLogger,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Complete a specialized service request (Provider-initiated)
   * Provider marks the service as completed
   */
  async completeByProvider(requestId: string, providerId: string): Promise<SndRequestEntity> {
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

    if (request.assigned_provider_id !== providerId) {
      throw new ForbiddenException({
        type: 'https://errors.bthwani.com/snd/unauthorized',
        title: 'Unauthorized',
        status: 403,
        code: 'SND-403-UNAUTHORIZED',
        detail: 'You are not the assigned provider for this request',
      });
    }

    if (
      request.status !== SndRequestStatus.IN_PROGRESS &&
      request.status !== SndRequestStatus.ACCEPTED
    ) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/snd/invalid_status',
        title: 'Invalid Status',
        status: 400,
        code: 'SND-400-INVALID-STATUS',
        detail: `Cannot complete request from status ${request.status}`,
      });
    }

    const oldStatus = request.status;
    request.status = SndRequestStatus.COMPLETED;
    request.completed_at = new Date();
    if (request.in_progress_at) {
      const duration = request.completed_at.getTime() - request.in_progress_at.getTime();
      request.resolution_time_minutes = Math.floor(duration / (1000 * 60));
    }

    const updated = await this.requestRepository.update(request);

    await this.notificationAdapter.notifyStatusChange(
      request,
      oldStatus,
      SndRequestStatus.COMPLETED,
    );

    await this.auditLogger.log({
      entityType: 'request',
      entityId: requestId,
      action: 'complete_by_provider',
      userId: providerId,
      oldValues: { status: oldStatus },
      newValues: { status: SndRequestStatus.COMPLETED },
    });

    return updated;
  }

  /**
   * Complete a specialized service request (Requester-initiated)
   * Requester confirms they received the service
   */
  async completeByRequester(requestId: string, requesterId: string): Promise<SndRequestEntity> {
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

    if (request.requester_id !== requesterId) {
      throw new ForbiddenException({
        type: 'https://errors.bthwani.com/snd/unauthorized',
        title: 'Unauthorized',
        status: 403,
        code: 'SND-403-UNAUTHORIZED',
        detail: 'You are not the requester for this request',
      });
    }

    if (request.status !== SndRequestStatus.IN_PROGRESS) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/snd/invalid_status',
        title: 'Invalid Status',
        status: 400,
        code: 'SND-400-INVALID-STATUS',
        detail: `Requester can only complete request from IN_PROGRESS status, current: ${request.status}`,
      });
    }

    const oldStatus = request.status;
    request.status = SndRequestStatus.COMPLETED;
    request.completed_at = new Date();
    if (request.in_progress_at) {
      const duration = request.completed_at.getTime() - request.in_progress_at.getTime();
      request.resolution_time_minutes = Math.floor(duration / (1000 * 60));
    }

    const updated = await this.requestRepository.update(request);

    await this.notificationAdapter.notifyStatusChange(
      request,
      oldStatus,
      SndRequestStatus.COMPLETED,
    );

    await this.auditLogger.log({
      entityType: 'request',
      entityId: requestId,
      action: 'complete_by_requester',
      userId: requesterId,
      oldValues: { status: oldStatus },
      newValues: { status: SndRequestStatus.COMPLETED },
    });

    return updated;
  }
}
