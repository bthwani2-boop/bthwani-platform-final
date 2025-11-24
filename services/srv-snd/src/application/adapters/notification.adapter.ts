import { Injectable } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { SndRequestEntity, SndRequestStatus } from '../../infrastructure/entities/request.entity';

@Injectable()
export class SndNotificationAdapter {
  constructor(private readonly logger: LoggerService) {}

  async notifyRequestCreated(request: SndRequestEntity): Promise<void> {
    this.logger.log('Request created notification', {
      requestId: request.id,
      requesterId: request.requester_id,
      type: request.type,
    });
    // TODO: Implement actual notification logic (SMS, Push, etc.)
  }

  async notifyStatusChange(
    request: SndRequestEntity,
    oldStatus: SndRequestStatus,
    newStatus: SndRequestStatus,
  ): Promise<void> {
    this.logger.log('Request status change notification', {
      requestId: request.id,
      oldStatus,
      newStatus,
      requesterId: request.requester_id,
      assignedProviderId: request.assigned_provider_id,
    });
    // TODO: Implement actual notification logic
  }

  async notifyRequestAccepted(request: SndRequestEntity): Promise<void> {
    this.logger.log('Request accepted notification', {
      requestId: request.id,
      requesterId: request.requester_id,
      assignedProviderId: request.assigned_provider_id,
    });
    // TODO: Implement actual notification logic
  }

  async notifyCloseCodeGenerated(request: SndRequestEntity): Promise<void> {
    this.logger.log('Close code generated notification', {
      requestId: request.id,
      requesterId: request.requester_id,
      assignedProviderId: request.assigned_provider_id,
    });
    // TODO: Implement actual notification logic
  }

  async notifyRequestClosed(request: SndRequestEntity): Promise<void> {
    this.logger.log('Request closed notification', {
      requestId: request.id,
      requesterId: request.requester_id,
      assignedProviderId: request.assigned_provider_id,
    });
    // TODO: Implement actual notification logic
  }

  async notifyNewMessage(message: any, request: SndRequestEntity): Promise<void> {
    this.logger.log('New chat message notification', {
      requestId: request.id,
      messageId: message.id,
      senderId: message.sender_id,
      requesterId: request.requester_id,
      assignedProviderId: request.assigned_provider_id,
    });
    // TODO: Implement actual notification logic
  }
}
