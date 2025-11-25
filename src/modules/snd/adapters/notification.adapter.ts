import { Injectable, Logger } from '@nestjs/common';
import { SndRequestEntity, SndRequestStatus, SndRequestType } from '../entities/request.entity';
import { safeLogger } from '../../../../shared/src/logging/safeLogger';
import { randomUUID } from 'crypto';

@Injectable()
export class SndNotificationAdapter {
  private readonly logger = new Logger(SndNotificationAdapter.name);

  async notifyRequestCreated(request: SndRequestEntity): Promise<void> {
    const correlationId = randomUUID();

    try {
      safeLogger.logBusinessEvent('Sending notification for new SND request', {
        correlation_id: correlationId,
        service: 'SND',
        operation_type: 'notification_request_created'
      }, {
        requestId: request.id,
        requestType: request.type,
        status: request.status
      });
      // TODO: Implement actual notification sending
    } catch (error) {
      safeLogger.error('Failed to send request creation notification', error, {
        correlation_id: correlationId,
        service: 'SND',
        operation_type: 'notification_request_created'
      }, {
        requestId: request.id
      });
    }
  }

  async notifyRequestAssigned(request: SndRequestEntity): Promise<void> {
    const correlationId = randomUUID();

    try {
      safeLogger.logBusinessEvent('Sending assignment notification for SND request', {
        correlation_id: correlationId,
        service: 'SND',
        operation_type: 'notification_request_assigned'
      }, {
        requestId: request.id,
        requestType: request.type,
        status: request.status
      });
      // TODO: Implement actual notification sending
    } catch (error) {
      safeLogger.error('Failed to send assignment notification', error, {
        correlation_id: correlationId,
        service: 'SND',
        operation_type: 'notification_request_assigned'
      }, {
        requestId: request.id
      });
    }
  }

  async notifyRequestCompleted(request: SndRequestEntity): Promise<void> {
    const correlationId = randomUUID();

    try {
      safeLogger.logBusinessEvent('Sending completion notification for SND request', {
        correlation_id: correlationId,
        service: 'SND',
        operation_type: 'notification_request_completed'
      }, {
        requestId: request.id,
        requestType: request.type,
        status: request.status
      });
      // TODO: Implement actual notification sending
    } catch (error) {
      safeLogger.error('Failed to send completion notification', error, {
        correlation_id: correlationId,
        service: 'SND',
        operation_type: 'notification_request_completed'
      }, {
        requestId: request.id
      });
    }
  }

  // Captain assignment notification removed - migrated to DSH Thwani as "ثواني" category

  async notifyNewMessage(
    request: SndRequestEntity,
    message: string,
    senderId: string,
    isUrgent: boolean,
  ): Promise<void> {
    const correlationId = randomUUID();

    try {
      safeLogger.logBusinessEvent('Sending new message notification for SND request', {
        correlation_id: correlationId,
        service: 'SND',
        operation_type: 'notification_new_message'
      }, {
        requestId: request.id,
        senderId: senderId,
        isUrgent: isUrgent,
        hasMessage: !!message
      });
      // TODO: Implement actual notification sending
    } catch (error) {
      safeLogger.error('Failed to send new message notification', error, {
        correlation_id: correlationId,
        service: 'SND',
        operation_type: 'notification_new_message'
      }, {
        requestId: request.id,
        senderId: senderId
      });
    }
  }
}