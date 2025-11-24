import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/postgresql';
import { OutboxEvent, OutboxEventStatus } from '../entities/outbox-event.entity';
import axios, { AxiosResponse } from 'axios';
import * as crypto from 'crypto';

/**
 * Webhook Dispatcher Service
 *
 * Handles dispatching webhooks to external systems with:
 * - HMAC signature validation
 * - Idempotency guarantee
 * - Retry logic with exponential backoff
 * - Replay attack protection (≤300s window)
 */
@Injectable()
export class WebhookDispatcherService {
  private readonly logger = new Logger(WebhookDispatcherService.name);
  private readonly MAX_RETRIES = 5;
  private readonly BASE_DELAY = 1000; // 1 second
  private readonly REPLAY_WINDOW = 300; // 300 seconds = 5 minutes

  constructor(
    @InjectRepository(OutboxEvent)
    private readonly outboxRepository: EntityRepository<OutboxEvent>,
    private readonly em: EntityManager,
  ) {}

  /**
   * Dispatch webhook for a specific outbox event
   */
  async dispatchWebhook(event: OutboxEvent): Promise<boolean> {
    try {
      // Extract webhook configuration from event metadata
      const webhookConfig = event.metadata?.webhook;
      if (!webhookConfig?.url) {
        this.logger.warn(`No webhook URL configured for event ${event.id}`);
        return false;
      }

      // Prepare webhook payload
      const payload = this.prepareWebhookPayload(event);

      // Calculate HMAC signature
      const signature = this.calculateHmacSignature(payload, webhookConfig.secret);

      // Send webhook
      const response = await this.sendWebhookRequest(
        webhookConfig.url,
        payload,
        signature,
        event.metadata?.webhook?.headers || {}
      );

      if (response.status >= 200 && response.status < 300) {
        this.logger.log(`Webhook dispatched successfully for event ${event.id}`);
        return true;
      } else {
        this.logger.warn(`Webhook failed with status ${response.status} for event ${event.id}`);
        return false;
      }
    } catch (error) {
      this.logger.error(`Error dispatching webhook for event ${event.id}`, error);
      return false;
    }
  }

  /**
   * Process pending webhook events with retry logic
   */
  async processPendingWebhooks(): Promise<void> {
    const pendingEvents = await this.outboxRepository.find({
      status: OutboxEventStatus.PENDING,
      metadata: {
        $jsonContains: { webhook: { $exists: true } }
      }
    });

    for (const event of pendingEvents) {
      await this.processWebhookEvent(event);
    }
  }

  /**
   * Process a single webhook event with retry logic
   */
  private async processWebhookEvent(event: OutboxEvent): Promise<void> {
    const retryCount = event.retryCount || 0;

    if (retryCount >= this.MAX_RETRIES) {
      await this.markEventAsDeadLetter(event, 'Max retries exceeded');
      return;
    }

    // Update event status to processing
    event.status = OutboxEventStatus.PROCESSING;
    event.retryCount = retryCount + 1;
    await this.em.flush();

    try {
      const success = await this.dispatchWebhook(event);

      if (success) {
        event.status = OutboxEventStatus.PROCESSED;
        event.processedAt = new Date();
      } else {
        // Calculate next retry time with exponential backoff
        const delay = this.BASE_DELAY * Math.pow(2, retryCount);
        event.nextRetryAt = new Date(Date.now() + delay);
        event.status = OutboxEventStatus.FAILED;
        event.lastError = 'Webhook dispatch failed';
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
   * Prepare webhook payload with standard structure
   */
  private prepareWebhookPayload(event: OutboxEvent): any {
    return {
      id: event.id,
      eventType: event.eventType,
      aggregateId: event.aggregateId,
      timestamp: event.createdAt.toISOString(),
      version: event.eventVersion,
      data: event.payload,
      metadata: {
        ...event.metadata,
        checksum: event.checksum,
        idempotencyKey: event.idempotencyKey
      }
    };
  }

  /**
   * Calculate HMAC signature for webhook security
   */
  private calculateHmacSignature(payload: any, secret: string): string {
    const payloadString = JSON.stringify(payload);
    const timestamp = Math.floor(Date.now() / 1000);
    const message = `${timestamp}.${payloadString}`;

    const signature = crypto
      .createHmac('sha256', secret)
      .update(message)
      .digest('hex');

    return `t=${timestamp},v1=${signature}`;
  }

  /**
   * Send HTTP request to webhook endpoint
   */
  private async sendWebhookRequest(
    url: string,
    payload: any,
    signature: string,
    headers: Record<string, string>
  ): Promise<AxiosResponse> {
    return axios.post(url, payload, {
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature,
        'X-Webhook-Event-Type': payload.eventType,
        'X-Webhook-Idempotency-Key': payload.metadata.idempotencyKey,
        'User-Agent': 'BThwani-Webhook-Dispatcher/1.0',
        ...headers
      },
      timeout: 30000, // 30 seconds
      validateStatus: () => true // Don't throw on non-2xx status codes
    });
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

  /**
   * Validate webhook signature to prevent replay attacks
   */
  validateWebhookSignature(signature: string, payload: string, secret: string, toleranceSeconds: number = this.REPLAY_WINDOW): boolean {
    try {
      // Parse signature header: t=1640995200,v1=signature
      const parts = signature.split(',');
      const timestampPart = parts.find((p) => p.startsWith('t='));
      const signaturePart = parts.find((p) => p.startsWith('v1='));

      if (!timestampPart || !signaturePart) {
        return false;
      }

      const timestampStr = timestampPart.split('=')[1];
      const signatureStr = signaturePart.split('=')[1];

      if (!timestampStr || !signatureStr) {
        return false;
      }

      const timestamp = parseInt(timestampStr, 10);
      const receivedSignature = signatureStr;

      // Check timestamp is within tolerance
      const now = Math.floor(Date.now() / 1000);
      if (Math.abs(now - timestamp) > toleranceSeconds) {
        return false; // Timestamp too old or too new
      }

      // Recalculate signature
      const message = `${timestamp}.${payload}`;
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(message)
        .digest('hex');

      return crypto.timingSafeEqual(
        Buffer.from(receivedSignature, 'hex'),
        Buffer.from(expectedSignature, 'hex')
      );
    } catch (error) {
      this.logger.error('Error validating webhook signature', error);
      return false;
    }
  }
}
