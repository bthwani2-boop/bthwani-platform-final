import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/postgresql';
import { OutboxEvent, OutboxEventStatus } from '../entities/outbox-event.entity';

/**
 * Notification Dispatcher Service
 *
 * Handles dispatching notifications (SMS, Push, Email) based on outbox events with:
 * - Multi-channel support (SMS, Push, Email)
 * - Template-based messaging
 * - Provider failover and retry logic
 * - Rate limiting and throttling
 */
@Injectable()
export class NotificationDispatcherService {
  private readonly logger = new Logger(NotificationDispatcherService.name);
  private readonly MAX_RETRIES = 3;
  private readonly BASE_DELAY = 2000; // 2 seconds

  constructor(
    @InjectRepository(OutboxEvent)
    private readonly outboxRepository: EntityRepository<OutboxEvent>,
    private readonly em: EntityManager,
  ) {}

  /**
   * Dispatch notifications for a specific outbox event
   */
  async dispatchNotifications(event: OutboxEvent): Promise<boolean> {
    try {
      // Extract notification configuration from event metadata
      const notifications = event.metadata?.notifications;
      if (!notifications || !Array.isArray(notifications)) {
        this.logger.warn(`No notifications configured for event ${event.id}`);
        return false;
      }

      let allSuccessful = true;

      // Process each notification
      for (const notification of notifications) {
        const success = await this.dispatchSingleNotification(event, notification);
        if (!success) {
          allSuccessful = false;
        }
      }

      return allSuccessful;
    } catch (error) {
      this.logger.error(`Error dispatching notifications for event ${event.id}`, error);
      return false;
    }
  }

  /**
   * Process pending notification events
   */
  async processPendingNotifications(): Promise<void> {
    const pendingEvents = await this.outboxRepository.find({
      status: OutboxEventStatus.PENDING,
      metadata: {
        $jsonContains: { notifications: { $exists: true } }
      }
    });

    for (const event of pendingEvents) {
      await this.processNotificationEvent(event);
    }
  }

  /**
   * Process a single notification event with retry logic
   */
  private async processNotificationEvent(event: OutboxEvent): Promise<void> {
    const retryCount = event.retryCount || 0;

    if (retryCount >= this.MAX_RETRIES) {
      await this.markEventAsDeadLetter(event, 'Max retries exceeded for notifications');
      return;
    }

    // Update event status to processing
    event.status = OutboxEventStatus.PROCESSING;
    event.retryCount = retryCount + 1;
    await this.em.flush();

    try {
      const success = await this.dispatchNotifications(event);

      if (success) {
        event.status = OutboxEventStatus.PROCESSED;
        event.processedAt = new Date();
      } else {
        const delay = this.BASE_DELAY * Math.pow(2, retryCount);
        event.nextRetryAt = new Date(Date.now() + delay);
        event.status = OutboxEventStatus.FAILED;
        event.lastError = 'Notification dispatch failed';
        event.lastErrorAt = new Date();
      }
    } catch (error) {
      event.status = OutboxEventStatus.FAILED;
      event.lastError = error.message;
      event.lastErrorAt = new Date();

      const delay = this.BASE_DELAY * Math.pow(2, retryCount);
      event.nextRetryAt = new Date(Date.now() + delay);
    }

    await this.em.flush();
  }

  /**
   * Dispatch a single notification
   */
  private async dispatchSingleNotification(event: OutboxEvent, notification: any): Promise<boolean> {
    const { type, recipient, template, data } = notification;

    try {
      switch (type) {
        case 'sms':
          return await this.sendSMS(recipient, template, data, event.payload);

        case 'push':
          return await this.sendPushNotification(recipient, template, data, event.payload);

        case 'email':
          return await this.sendEmail(recipient, template, data, event.payload);

        default:
          this.logger.warn(`Unknown notification type: ${type} for event ${event.id}`);
          return false;
      }
    } catch (error) {
      this.logger.error(`Error dispatching ${type} notification for event ${event.id}`, error);
      return false;
    }
  }

  /**
   * Send SMS notification
   */
  private async sendSMS(phoneNumber: string, template: string, data: any, eventPayload: any): Promise<boolean> {
    try {
      // Prepare SMS content
      const content = this.renderTemplate(template, { ...data, ...eventPayload });

      // Here you would integrate with SMS provider (e.g., Twilio, AWS SNS, local provider)
      // For now, we'll simulate the call
      this.logger.log(`Sending SMS to ${phoneNumber}: ${content.substring(0, 50)}...`);

      // Simulate API call
      await this.simulateProviderCall('SMS', phoneNumber, content);

      return true;
    } catch (error) {
      this.logger.error(`SMS send failed to ${phoneNumber}`, error);
      return false;
    }
  }

  /**
   * Send push notification
   */
  private async sendPushNotification(deviceToken: string, template: string, data: any, eventPayload: any): Promise<boolean> {
    try {
      // Prepare push notification content
      const content = this.renderTemplate(template, { ...data, ...eventPayload });
      const { title, body } = this.parsePushContent(content);

      // Here you would integrate with push provider (e.g., Firebase, OneSignal, local service)
      this.logger.log(`Sending push to ${deviceToken}: ${title}`);

      // Simulate API call
      await this.simulateProviderCall('Push', deviceToken, title);

      return true;
    } catch (error) {
      this.logger.error(`Push notification send failed to ${deviceToken}`, error);
      return false;
    }
  }

  /**
   * Send email notification
   */
  private async sendEmail(emailAddress: string, template: string, data: any, eventPayload: any): Promise<boolean> {
    try {
      // Prepare email content
      const content = this.renderTemplate(template, { ...data, ...eventPayload });
      const { subject, body } = this.parseEmailContent(content);

      // Here you would integrate with email provider (e.g., SendGrid, AWS SES, local SMTP)
      this.logger.log(`Sending email to ${emailAddress}: ${subject}`);

      // Simulate API call
      await this.simulateProviderCall('Email', emailAddress, subject);

      return true;
    } catch (error) {
      this.logger.error(`Email send failed to ${emailAddress}`, error);
      return false;
    }
  }

  /**
   * Render template with data
   */
  private renderTemplate(template: string, data: any): string {
    // Simple template rendering - replace {{variable}} with values
    let result = template;
    for (const [key, value] of Object.entries(data)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      result = result.replace(regex, String(value));
    }
    return result;
  }

  /**
   * Parse push notification content
   */
  private parsePushContent(content: string): { title: string; body: string } {
    const lines = content.split('\n');
    return {
      title: lines[0] || 'Notification',
      body: lines.slice(1).join('\n') || content
    };
  }

  /**
   * Parse email content
   */
  private parseEmailContent(content: string): { subject: string; body: string } {
    const lines = content.split('\n');
    return {
      subject: lines[0] || 'Notification',
      body: lines.slice(1).join('\n') || content
    };
  }

  /**
   * Simulate provider API call (replace with actual provider integration)
   */
  private async simulateProviderCall(provider: string, recipient: string, content: string): Promise<void> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));

    // Simulate occasional failures (5% failure rate)
    if (Math.random() < 0.05) {
      throw new Error(`${provider} provider temporarily unavailable`);
    }

    this.logger.debug(`${provider} sent successfully to ${recipient}`);
  }

  /**
   * Mark event as dead letter when all retries are exhausted
   */
  private async markEventAsDeadLetter(event: OutboxEvent, reason: string): Promise<void> {
    event.status = OutboxEventStatus.DEAD_LETTER;
    event.lastError = reason;
    event.lastErrorAt = new Date();
    await this.em.flush();

    this.logger.warn(`Event ${event.id} marked as dead letter: ${reason}`);
  }
}
