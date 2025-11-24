import { Injectable, Logger } from '@nestjs/common';
import { SndRequestEntity, SndRequestStatus, SndRequestType } from '../entities/request.entity';

@Injectable()
export class SndNotificationAdapter {
  private readonly logger = new Logger(SndNotificationAdapter.name);

  async notifyRequestCreated(request: SndRequestEntity): Promise<void> {
    try {
      this.logger.log(`Sending notification for new request ${request.id}`);
      // TODO: Implement actual notification sending
    } catch (error) {
      this.logger.error(`Failed to send request creation notification: ${error}`);
    }
  }

  async notifyRequestAssigned(request: SndRequestEntity): Promise<void> {
    try {
      this.logger.log(`Sending assignment notification for request ${request.id}`);
      // TODO: Implement actual notification sending
    } catch (error) {
      this.logger.error(`Failed to send assignment notification: ${error}`);
    }
  }

  async notifyRequestCompleted(request: SndRequestEntity): Promise<void> {
    try {
      this.logger.log(`Sending completion notification for request ${request.id}`);
      // TODO: Implement actual notification sending
    } catch (error) {
      this.logger.error(`Failed to send completion notification: ${error}`);
    }
  }

  async notifyCaptainAssigned(request: SndRequestEntity): Promise<void> {
    try {
      this.logger.log(`Sending captain assignment notification for request ${request.id}`);
      // TODO: Implement actual notification sending
    } catch (error) {
      this.logger.error(`Failed to send captain assignment notification: ${error}`);
    }
  }

  async notifyNewMessage(
    request: SndRequestEntity,
    message: string,
    senderId: string,
    isUrgent: boolean,
  ): Promise<void> {
    try {
      this.logger.log(`Sending new message notification for request ${request.id}`);
      // TODO: Implement actual notification sending
    } catch (error) {
      this.logger.error(`Failed to send new message notification: ${error}`);
    }
  }
}