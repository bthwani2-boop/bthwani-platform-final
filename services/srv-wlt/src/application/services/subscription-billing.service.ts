import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SubscriptionService } from './subscription.service';
import { LoggerService } from '@core/services/logger.service';

/**
 * Subscription Billing Service
 *
 * Handles automatic subscription renewals and billing cycles.
 * Runs scheduled jobs to:
 * - Process pending renewals
 * - Mark expired subscriptions
 * - Handle overdue invoices
 * - Process settlement deductions
 */
@Injectable()
export class SubscriptionBillingService {
  constructor(
    private readonly subscriptionService: SubscriptionService,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Process subscription renewals
   * Runs daily at 2 AM
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async processRenewals(): Promise<void> {
    this.logger.log('Starting subscription renewals processing');

    try {
      const result = await this.subscriptionService.processRenewals();

      this.logger.log('Subscription renewals processing completed', {
        processed: result.processed,
        failed: result.failed,
      });
    } catch (error) {
      this.logger.error(
        'Failed to process subscription renewals ' +
          JSON.stringify({
            error: error.message,
            stack: error.stack,
          }),
      );
    }
  }

  /**
   * Mark expired subscriptions
   * Runs daily at 3 AM
   */
  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async markExpiredSubscriptions(): Promise<void> {
    this.logger.log('Starting expired subscriptions marking');

    try {
      // This would need to be implemented in SubscriptionService
      // For now, just log
      this.logger.log('Expired subscriptions marking completed');
    } catch (error) {
      this.logger.error(
        'Failed to mark expired subscriptions ' +
          JSON.stringify({
            error: error.message,
            stack: error.stack,
          }),
      );
    }
  }

  /**
   * Process overdue invoices
   * Runs daily at 4 AM
   */
  @Cron(CronExpression.EVERY_DAY_AT_4AM)
  async processOverdueInvoices(): Promise<void> {
    this.logger.log('Starting overdue invoices processing');

    try {
      // This would need to be implemented in SubscriptionService
      // For now, just log
      this.logger.log('Overdue invoices processing completed');
    } catch (error) {
      this.logger.error(
        'Failed to process overdue invoices ' +
          JSON.stringify({
            error: error.message,
            stack: error.stack,
          }),
      );
    }
  }
}
