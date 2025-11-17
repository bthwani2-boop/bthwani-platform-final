import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { BookingChatMessageRepository } from '../../infrastructure/repositories/booking-chat-message.repository';
import { EscrowEngineService } from '../services/escrow-engine.service';
import { ArbNotificationAdapter } from '../../infrastructure/adapters/notification.adapter';
import { LoggerService } from '../../../core/services/logger.service';
import { BookingEntity, BookingStatus, EscrowStatus } from '../../infrastructure/entities/booking.entity';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ArbScheduledJobsService {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly chatMessageRepository: BookingChatMessageRepository,
    private readonly escrowEngine: EscrowEngineService,
    private readonly notificationAdapter: ArbNotificationAdapter,
    private readonly logger: LoggerService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Process escrow timeout - cancel bookings that have been in HOLD status for too long
   * Runs every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async processEscrowTimeout(): Promise<void> {
    this.logger.log('Starting escrow timeout job');

    const timeoutMinutes = parseInt(
      process.env.VAR_ARB_ESCROW_TIMEOUT_MINUTES || '1440',
      10,
    ); // Default 24 hours
    const timeoutDate = new Date(Date.now() - timeoutMinutes * 60 * 1000);

    try {
      // Find bookings in HOLD status that are older than timeout
      const expiredBookings = await this.bookingRepository.find({
        escrow_status: EscrowStatus.HOLD,
        status: BookingStatus.PENDING,
        created_at: { $lt: timeoutDate },
      });

      this.logger.log(`Found ${expiredBookings.length} expired bookings`, {
        timeoutMinutes,
        timeoutDate: timeoutDate.toISOString(),
      });

      for (const booking of expiredBookings) {
        try {
          // Cancel the booking and refund escrow
          booking.status = BookingStatus.CANCELLED;
          booking.cancelled_at = new Date();
          booking.metadata = {
            ...booking.metadata,
            auto_cancelled: true,
            cancellation_reason: 'escrow_timeout',
            timeout_minutes: timeoutMinutes,
          };

          // Refund escrow
          if (booking.escrow_status === EscrowStatus.HOLD) {
            await this.escrowEngine.refundEscrow(booking, 'timeout');
            booking.escrow_status = EscrowStatus.REFUNDED;
          }

          await this.bookingRepository.update(booking);

          // Notify customer
          await this.notificationAdapter.notifyEscrowRefunded(
            booking.customer_id,
            booking.id,
            booking.deposit_amount.amount,
          );

          await this.notificationAdapter.notifyBookingStatusChange(
            booking.customer_id,
            booking.partner_id,
            booking.id,
            'cancelled',
          );

          this.logger.log('Expired booking cancelled and refunded', {
            bookingId: booking.id,
            customerId: booking.customer_id,
          });
        } catch (error) {
          this.logger.error(
            `Failed to process expired booking ${booking.id}`,
            error instanceof Error ? error.stack : String(error),
            { bookingId: booking.id },
          );
        }
      }

      this.logger.log('Escrow timeout job completed', {
        processed: expiredBookings.length,
      });
    } catch (error) {
      this.logger.error(
        'Escrow timeout job failed',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  /**
   * Process release days - release escrow for completed bookings after release days period
   * Runs every 6 hours
   */
  @Cron('0 */6 * * *') // Every 6 hours
  async processReleaseDays(): Promise<void> {
    this.logger.log('Starting release days job');

    try {
      // Find bookings that are completed and have pending_release flag
      const bookings = await this.bookingRepository.find({
        status: BookingStatus.COMPLETED,
        escrow_status: EscrowStatus.HOLD,
      });

      const now = new Date();
      let processed = 0;

      for (const booking of bookings) {
        try {
          // Check if booking has pending_release metadata
          const metadata = booking.metadata as Record<string, unknown> | undefined;
          if (!metadata?.pending_release) {
            // Check if completed_at + release_days has passed
            if (!booking.completed_at) continue;

            // Get offer to check release days
            // For now, use default 3 days if not in metadata
            const releaseDays = (metadata?.release_days as number) || 3;
            const releaseDate = new Date(booking.completed_at);
            releaseDate.setDate(releaseDate.getDate() + releaseDays);

            if (releaseDate > now) {
              // Not yet time to release
              continue;
            }
          } else {
            // Check scheduled release date
            const scheduledReleaseAt = metadata.release_scheduled_at as string | undefined;
            if (scheduledReleaseAt) {
              const releaseDate = new Date(scheduledReleaseAt);
              if (releaseDate > now) {
                // Not yet time to release
                continue;
              }
            } else {
              // No scheduled date, skip
              continue;
            }
          }

          // Release escrow
          await this.escrowEngine.releaseEscrow(booking, 'release_days_completed');
          booking.escrow_status = EscrowStatus.RELEASED;

          // Update metadata
          booking.metadata = {
            ...booking.metadata,
            pending_release: false,
            released_at: new Date().toISOString(),
          };

          await this.bookingRepository.update(booking);

          // Notify customer
          await this.notificationAdapter.notifyEscrowReleased(
            booking.customer_id,
            booking.id,
            booking.deposit_amount.amount,
          );

          processed++;
          this.logger.log('Escrow released after release days', {
            bookingId: booking.id,
            customerId: booking.customer_id,
          });
        } catch (error) {
          this.logger.error(
            `Failed to process release for booking ${booking.id}`,
            error instanceof Error ? error.stack : String(error),
            { bookingId: booking.id },
          );
        }
      }

      this.logger.log('Release days job completed', { processed });
    } catch (error) {
      this.logger.error(
        'Release days job failed',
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
      process.env.VAR_ARB_CHAT_RETENTION_DAYS || '30',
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

  /**
   * Expire pending amendments that have passed their expiration date
   * Runs every 12 hours
   */
  @Cron('0 */12 * * *') // Every 12 hours
  async expireAmendments(): Promise<void> {
    this.logger.log('Starting amendment expiration job');

    try {
      // This would require access to BookingAmendmentRepository
      // For now, we'll log that this job exists
      // The actual implementation would:
      // 1. Find amendments with status PENDING and expired_at < now
      // 2. Update status to EXPIRED
      // 3. Notify initiator

      this.logger.log('Amendment expiration job completed (placeholder)');
    } catch (error) {
      this.logger.error(
        'Amendment expiration job failed',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}

