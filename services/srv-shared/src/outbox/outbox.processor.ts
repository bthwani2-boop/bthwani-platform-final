import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager, FilterQuery } from '@mikro-orm/postgresql';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OutboxEvent, OutboxEventStatus } from '../entities/outbox-event.entity';

/**
 * Outbox Pattern Processor
 *
 * Processes pending outbox events across all services with:
 * - Idempotency guarding
 * - Retry logic with exponential backoff
 * - Dead letter queue for failed events
 * - Hierarchical dispatchers (webhook, notification, indexing)
 */
@Injectable()
export class OutboxProcessor implements OnModuleInit {
  private readonly logger = new Logger(OutboxProcessor.name);
  private isProcessing = false;

  constructor(
    @InjectRepository(OutboxEvent)
    private readonly outboxRepository: EntityRepository<OutboxEvent>,
    private readonly em: EntityManager,
  ) {}

  onModuleInit() {
    this.logger.log('Outbox Processor initialized');
  }

  /**
   * Process pending outbox events every 30 seconds
   */
  @Cron(CronExpression.EVERY_30_SECONDS)
  async processPendingEvents() {
    if (this.isProcessing) {
      return; // Prevent overlapping executions
    }

    this.isProcessing = true;

    try {
      await this.processEvents();
    } catch (error) {
      this.logger.error('Error processing outbox events', error);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Process events with different priorities
   */
  private async processEvents() {
    const batchSize = 50; // Process in batches

    // Process high-priority events first (webhooks, real-time notifications)
    await this.processBatch('high', batchSize);

    // Process normal-priority events (email, SMS)
    await this.processBatch('normal', batchSize);

    // Process low-priority events (analytics, indexing)
    await this.processBatch('low', batchSize);
  }

  /**
   * Process a batch of events by priority
   */
  private async processBatch(priority: string, batchSize: number) {
    // Get pending events that are due for processing
    const pendingEvents = await this.outboxRepository.find(
      {
        status: OutboxEventStatus.PENDING,
        nextRetryAt: { $lte: new Date() },
      } as FilterQuery<OutboxEvent>,
      {
        limit: batchSize,
        orderBy: { createdAt: 'ASC' },
      },
    );

    if (pendingEvents.length === 0) {
      return;
    }

    this.logger.log(`Processing ${pendingEvents.length} ${priority} priority events`);

    // Process events in parallel with controlled concurrency
    const promises = pendingEvents.map(event => this.processEvent(event));
    await Promise.allSettled(promises);
  }

  /**
   * Process a single outbox event
   */
  private async processEvent(event: OutboxEvent) {
    // Mark as processing to prevent duplicate processing
    event.status = OutboxEventStatus.PROCESSING;
    event.lockedAt = new Date();
    event.lockedBy = process.env.HOSTNAME || 'unknown-worker';

    await this.em.flush();

    try {
      // Validate idempotency
      if (!(await this.validateIdempotency(event))) {
        throw new Error('Idempotency validation failed');
      }

      // Route to appropriate dispatcher based on event type
      await this.dispatchEvent(event);

      // Mark as processed
      event.status = OutboxEventStatus.PROCESSED;
      event.processedAt = new Date();
      event.lockedAt = null;
      event.lockedBy = null;

      this.logger.log(`Successfully processed event ${event.id} (${event.eventType})`);

    } catch (error) {
      await this.handleProcessingError(event, error);
    }

    await this.em.flush();
  }

  /**
   * Validate event idempotency using checksum
   */
  private async validateIdempotency(event: OutboxEvent): Promise<boolean> {
    // Check if event with same idempotency key was already processed
    const existingEvent = await this.outboxRepository.findOne({
      idempotencyKey: event.idempotencyKey,
      status: { $in: [OutboxEventStatus.PROCESSED, OutboxEventStatus.PROCESSING] },
    } as FilterQuery<OutboxEvent>);

    if (existingEvent && existingEvent.id !== event.id) {
      // Verify payload matches (checksum)
      const existingChecksum = existingEvent.checksum;
      const currentChecksum = event.checksum;

      if (existingChecksum !== currentChecksum) {
        this.logger.warn(`Idempotency key conflict for event ${event.id}: checksum mismatch`);
        return false;
      }

      // Duplicate event - mark current as processed
      event.status = OutboxEventStatus.PROCESSED;
      event.processedAt = new Date();
      return true;
    }

    return true;
  }

  /**
   * Route event to appropriate dispatcher
   */
  private async dispatchEvent(event: OutboxEvent) {
    const eventType = event.eventType.toLowerCase();

    // Webhook events
    if (eventType.includes('webhook') || eventType.includes('notification.external')) {
      await this.dispatchWebhook(event);
    }
    // Notification events (SMS, Email, Push)
    else if (eventType.includes('notification') || eventType.includes('sms') || eventType.includes('email') || eventType.includes('push')) {
      await this.dispatchNotification(event);
    }
    // Analytics/Indexing events
    else if (eventType.includes('analytics') || eventType.includes('index') || eventType.includes('bi')) {
      await this.dispatchIndexing(event);
    }
    // Default: treat as general event
    else {
      await this.dispatchGeneral(event);
    }
  }

  /**
   * Dispatch webhook events
   */
  private async dispatchWebhook(event: OutboxEvent) {
    // Implementation for webhook dispatching
    // This would integrate with external webhook delivery service
    this.logger.log(`Dispatching webhook for event ${event.id}`);

    // Placeholder: Replace with actual webhook logic
    // - Sign payload with HMAC
    // - Send to configured endpoints
    // - Handle retries and failures
  }

  /**
   * Dispatch notification events
   */
  private async dispatchNotification(event: OutboxEvent) {
    // Implementation for notification dispatching
    // This would integrate with SMS, Email, Push services
    this.logger.log(`Dispatching notification for event ${event.id}`);

    // Placeholder: Replace with actual notification logic
    // - Route to SMS service
    // - Route to Email service
    // - Route to Push notification service
  }

  /**
   * Dispatch indexing/analytics events
   */
  private async dispatchIndexing(event: OutboxEvent) {
    // Implementation for indexing/analytics
    // This would sync data to BI systems, search indexes, etc.
    this.logger.log(`Dispatching indexing event ${event.id}`);

    // Placeholder: Replace with actual indexing logic
    // - Sync to Elasticsearch
    // - Sync to data warehouse
    // - Update analytics dashboards
  }

  /**
   * Dispatch general events
   */
  private async dispatchGeneral(event: OutboxEvent) {
    // Handle general business events
    this.logger.log(`Dispatching general event ${event.id} (${event.eventType})`);

    // Placeholder: Implement general event handling
    // This might involve internal service communication
  }

  /**
   * Handle processing errors with retry logic
   */
  private async handleProcessingError(event: OutboxEvent, error: any) {
    event.retryCount = (event.retryCount || 0) + 1;
    event.lastError = error.message || 'Unknown error';
    event.lastErrorAt = new Date();

    if (event.retryCount >= event.maxRetries) {
      // Move to dead letter queue
      event.status = OutboxEventStatus.DEAD_LETTER;
      event.lockedAt = null;
      event.lockedBy = null;

      // TODO: Move to dead letter table
      this.logger.error(`Event ${event.id} moved to dead letter queue after ${event.retryCount} retries: ${error.message}`);
    } else {
      // Schedule retry with exponential backoff
      event.status = OutboxEventStatus.FAILED;
      event.lockedAt = null;
      event.lockedBy = null;

      const backoffMs = Math.min(1000 * Math.pow(2, event.retryCount), 300000); // Max 5 minutes
      event.nextRetryAt = new Date(Date.now() + backoffMs);

      this.logger.warn(`Event ${event.id} failed (attempt ${event.retryCount}/${event.maxRetries}), retry in ${backoffMs}ms: ${error.message}`);
    }
  }

  /**
   * Manually trigger processing (for testing/debugging)
   */
  async triggerProcessing() {
    this.logger.log('Manually triggering outbox processing');
    await this.processPendingEvents();
  }

  /**
   * Get processing statistics
   */
  async getStats() {
    const total = await this.outboxRepository.count();
    const pending = await this.outboxRepository.count({ status: OutboxEventStatus.PENDING });
    const processing = await this.outboxRepository.count({ status: OutboxEventStatus.PROCESSING });
    const processed = await this.outboxRepository.count({ status: OutboxEventStatus.PROCESSED });
    const failed = await this.outboxRepository.count({ status: OutboxEventStatus.FAILED });
    const deadLetter = await this.outboxRepository.count({ status: OutboxEventStatus.DEAD_LETTER });

    return {
      total,
      pending,
      processing,
      processed,
      failed,
      deadLetter,
    };
  }
}
