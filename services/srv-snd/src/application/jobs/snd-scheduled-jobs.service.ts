import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SndRequestRepository } from '../../infrastructure/repositories/request.repository';
import { SndChatMessageRepository } from '../../infrastructure/repositories/chat-message.repository';
import { SndRequestEntity, SndRequestStatus } from '../../infrastructure/entities/request.entity';
import { SndNotificationAdapter } from '../../infrastructure/adapters/notification.adapter';
import { SndAuditLogger } from '../services/audit-logger.service';
import { LoggerService } from '../../../core/services/logger.service';

@Injectable()
export class SndScheduledJobsService {
  constructor(
    private readonly requestRepository: SndRequestRepository,
    private readonly chatMessageRepository: SndChatMessageRepository,
    private readonly notificationAdapter: SndNotificationAdapter,
    private readonly auditLogger: SndAuditLogger,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Process expired requests - cancel requests that have been pending for too long
   * Runs every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async processExpiredRequests(): Promise<void> {
    this.logger.log('Starting expired requests processing job');

    const expiryHours = parseInt(
      process.env.VAR_SND_REQUEST_EXPIRY_HOURS || '48',
      10,
    ); // Default 48 hours
    const cutoffDate = new Date(Date.now() - expiryHours * 60 * 60 * 1000);

    try {
      // Find pending/ROUTED requests older than expiry hours
      const expiredRequests = await this.requestRepository.find({
        status: SndRequestStatus.PENDING,
        created_at: { $lt: cutoffDate },
      });
      const expiredRouted = await this.requestRepository.find({
        status: SndRequestStatus.ROUTED,
        created_at: { $lt: cutoffDate },
      });

      const allExpired = [...expiredRequests, ...expiredRouted];

      this.logger.log(`Found ${allExpired.length} expired requests to cancel`, {
        expiryHours,
        cutoffDate: cutoffDate.toISOString(),
      });

      for (const request of allExpired) {
        try {
          const oldStatus = request.status;
          request.status = SndRequestStatus.CANCELLED;
          request.cancelled_at = new Date();
          request.cancellation_reason = 'Request expired - no provider accepted within time limit';

          await this.requestRepository.update(request);

          await this.notificationAdapter.notifyStatusChange(
            request,
            oldStatus,
            SndRequestStatus.CANCELLED,
          );

          await this.auditLogger.log({
            entityType: 'request',
            entityId: request.id,
            action: 'expire_request',
            userId: 'system',
            oldValues: { status: oldStatus },
            newValues: {
              status: SndRequestStatus.CANCELLED,
              cancellation_reason: 'Request expired',
            },
          });

          this.logger.log(`Expired request: ${request.id}`);
        } catch (error) {
          this.logger.error(
            `Failed to expire request ${request.id}`,
            error instanceof Error ? error.stack : String(error),
            { requestId: request.id },
          );
        }
      }

      this.logger.log('Expired requests processing job completed', {
        expired: allExpired.length,
      });
    } catch (error) {
      this.logger.error(
        'Expired requests processing job failed',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  /**
   * Cleanup old chat messages based on retention policy
   * Runs daily at 2 AM
   */
  @Cron('0 2 * * *') // Daily at 2 AM
  async cleanupChatMessages(): Promise<void> {
    this.logger.log('Starting chat retention cleanup job');

    const retentionDays = parseInt(
      process.env.VAR_SND_CHAT_RETENTION_DAYS || '30',
      10,
    ); // Default 30 days
    const cutoffDate = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

    try {
      // Find old messages
      const oldMessages = await this.chatMessageRepository.find({
        created_at: { $lt: cutoffDate },
      });

      this.logger.log(`Found ${oldMessages.length} old chat messages to cleanup`, {
        retentionDays,
        cutoffDate: cutoffDate.toISOString(),
      });

      // Delete old messages
      for (const message of oldMessages) {
        try {
          await this.chatMessageRepository.delete(message.id);
        } catch (error) {
          this.logger.error(
            `Failed to delete chat message ${message.id}`,
            error instanceof Error ? error.stack : String(error),
            { messageId: message.id },
          );
        }
      }

      this.logger.log('Chat retention cleanup job completed', {
        deleted: oldMessages.length,
      });
    } catch (error) {
      this.logger.error(
        'Chat retention cleanup job failed',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}

