import { Injectable, Logger } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { OutboxEvent } from '../entities/outbox-event.entity';
import * as crypto from 'crypto';

/**
 * Outbox Service
 *
 * Provides utilities for publishing events to the outbox pattern.
 * Ensures idempotency and data integrity.
 */
@Injectable()
export class OutboxService {
  private readonly logger = new Logger(OutboxService.name);

  constructor(private readonly em: EntityManager) {}

  /**
   * Publish an event to the outbox
   *
   * @param schemaName - Database schema (service name)
   * @param aggregateId - ID of the aggregate/entity
   * @param eventType - Type of the event
   * @param payload - Event payload data
   * @param metadata - Optional metadata
   * @param idempotencyKey - Optional custom idempotency key (auto-generated if not provided)
   * @returns The created outbox event
   */
  async publishEvent(
    schemaName: string,
    aggregateId: string,
    eventType: string,
    payload: any,
    metadata?: any,
    idempotencyKey?: string,
  ): Promise<OutboxEvent> {
    // Generate idempotency key if not provided
    if (!idempotencyKey) {
      idempotencyKey = crypto.randomUUID();
    }

    // Calculate checksum for integrity verification
    const payloadString = JSON.stringify(payload);
    const checksum = crypto.createHash('sha256').update(payloadString).digest('hex');

    // Create outbox event
    const event = new OutboxEvent(
      aggregateId,
      eventType,
      payload,
      idempotencyKey,
      checksum,
    );

    if (metadata) {
      event.metadata = metadata;
    }

    // Save to the appropriate schema's outbox table
    // Note: This assumes the EM is configured to work with the correct schema
    // In a multi-tenant setup, you might need schema-specific entity managers
    await this.em.persistAndFlush(event);

    this.logger.log(`Published event ${event.id} (${eventType}) to ${schemaName} outbox`);

    return event;
  }

  /**
   * Publish multiple events in a transaction
   */
  async publishEvents(
    schemaName: string,
    events: Array<{
      aggregateId: string;
      eventType: string;
      payload: any;
      metadata?: any;
      idempotencyKey?: string;
    }>,
  ): Promise<OutboxEvent[]> {
    return await this.em.transactional(async (em) => {
      const publishedEvents: OutboxEvent[] = [];

      for (const eventData of events) {
        const event = await this.publishEvent(
          schemaName,
          eventData.aggregateId,
          eventData.eventType,
          eventData.payload,
          eventData.metadata,
          eventData.idempotencyKey,
        );
        publishedEvents.push(event);
      }

      return publishedEvents;
    });
  }

  /**
   * Publish business event with standard structure
   */
  async publishBusinessEvent(
    schemaName: string,
    aggregateId: string,
    eventType: string,
    aggregateType: string,
    changes: any,
    userId?: string,
    correlationId?: string,
  ): Promise<OutboxEvent> {
    const payload = {
      aggregateId,
      aggregateType,
      eventType,
      changes,
      timestamp: new Date().toISOString(),
      userId,
      correlationId,
    };

    const metadata = {
      source: schemaName,
      version: '1.0',
      correlationId,
    };

    return this.publishEvent(
      schemaName,
      aggregateId,
      eventType,
      payload,
      metadata,
    );
  }

  /**
   * Publish webhook notification event
   */
  async publishWebhookEvent(
    schemaName: string,
    webhookUrl: string,
    payload: any,
    headers?: Record<string, string>,
    secret?: string,
  ): Promise<OutboxEvent> {
    // Generate HMAC signature if secret provided
    let signature: string | undefined;
    if (secret) {
      const payloadString = JSON.stringify(payload);
      signature = crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
    }

    const eventPayload = {
      webhookUrl,
      payload,
      headers: headers || {},
      signature,
      timestamp: new Date().toISOString(),
    };

    return this.publishEvent(
      schemaName,
      crypto.randomUUID(), // Use random ID for webhook events
      'webhook.notification',
      eventPayload,
      { priority: 'high' },
    );
  }

  /**
   * Publish notification event (SMS, Email, Push)
   */
  async publishNotificationEvent(
    schemaName: string,
    notificationType: 'sms' | 'email' | 'push',
    recipient: string,
    content: any,
    priority: 'high' | 'normal' | 'low' = 'normal',
  ): Promise<OutboxEvent> {
    const eventPayload = {
      notificationType,
      recipient,
      content,
      priority,
      timestamp: new Date().toISOString(),
    };

    return this.publishEvent(
      schemaName,
      crypto.randomUUID(),
      `notification.${notificationType}`,
      eventPayload,
      { priority },
    );
  }

  /**
   * Publish analytics/indexing event
   */
  async publishAnalyticsEvent(
    schemaName: string,
    eventType: string,
    data: any,
    destination: string,
  ): Promise<OutboxEvent> {
    const eventPayload = {
      data,
      destination,
      timestamp: new Date().toISOString(),
    };

    return this.publishEvent(
      schemaName,
      crypto.randomUUID(),
      `analytics.${eventType}`,
      eventPayload,
      { priority: 'low' },
    );
  }

  /**
   * Check if an event with the given idempotency key already exists
   */
  async eventExists(idempotencyKey: string): Promise<boolean> {
    const count = await this.em.count(OutboxEvent, { idempotencyKey });
    return count > 0;
  }

  /**
   * Get event statistics for monitoring
   */
  async getEventStats(schemaName: string) {
    // This would require schema-specific queries
    // Implementation depends on your multi-schema setup
    return {
      schemaName,
      message: 'Statistics query implementation depends on multi-schema EM configuration',
    };
  }
}
