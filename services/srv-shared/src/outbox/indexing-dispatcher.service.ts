import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/postgresql';
import { OutboxEvent, OutboxEventStatus } from '../entities/outbox-event.entity';

/**
 * Indexing Dispatcher Service
 *
 * Handles dispatching events to indexing/analytics systems without coupling:
 * - BI tools integration
 * - Analytics platforms
 * - Search engines
 * - Data warehouses
 * - Real-time dashboards
 */
@Injectable()
export class IndexingDispatcherService {
  private readonly logger = new Logger(IndexingDispatcherService.name);
  private readonly MAX_RETRIES = 3;
  private readonly BASE_DELAY = 5000; // 5 seconds for indexing (less critical)

  constructor(
    @InjectRepository(OutboxEvent)
    private readonly outboxRepository: EntityRepository<OutboxEvent>,
    private readonly em: EntityManager,
  ) {}

  /**
   * Dispatch indexing events for a specific outbox event
   */
  async dispatchIndexingEvents(event: OutboxEvent): Promise<boolean> {
    try {
      // Extract indexing configuration from event metadata
      const indexing = event.metadata?.indexing;
      if (!indexing || !Array.isArray(indexing)) {
        this.logger.debug(`No indexing configured for event ${event.id}`);
        return true; // Not an error, just no indexing needed
      }

      let allSuccessful = true;

      // Process each indexing target
      for (const indexConfig of indexing) {
        const success = await this.dispatchToIndex(event, indexConfig);
        if (!success) {
          allSuccessful = false;
        }
      }

      return allSuccessful;
    } catch (error) {
      this.logger.error(`Error dispatching indexing events for event ${event.id}`, error);
      return false;
    }
  }

  /**
   * Process pending indexing events
   */
  async processPendingIndexing(): Promise<void> {
    const pendingEvents = await this.outboxRepository.find({
      status: OutboxEventStatus.PENDING,
      metadata: {
        $jsonContains: { indexing: { $exists: true } }
      }
    });

    for (const event of pendingEvents) {
      await this.processIndexingEvent(event);
    }
  }

  /**
   * Process a single indexing event with retry logic
   */
  private async processIndexingEvent(event: OutboxEvent): Promise<void> {
    const retryCount = event.retryCount || 0;

    if (retryCount >= this.MAX_RETRIES) {
      // For indexing, we don't mark as dead letter since it's not critical
      // Just log and continue
      this.logger.warn(`Indexing failed permanently for event ${event.id} after ${retryCount} retries`);
      event.status = OutboxEventStatus.PROCESSED; // Mark as processed anyway
      event.processedAt = new Date();
      await this.em.flush();
      return;
    }

    // Update event status to processing
    event.status = OutboxEventStatus.PROCESSING;
    event.retryCount = retryCount + 1;
    await this.em.flush();

    try {
      const success = await this.dispatchIndexingEvents(event);

      if (success) {
        event.status = OutboxEventStatus.PROCESSED;
        event.processedAt = new Date();
      } else {
        const delay = this.BASE_DELAY * Math.pow(2, retryCount);
        event.nextRetryAt = new Date(Date.now() + delay);
        event.status = OutboxEventStatus.FAILED;
        event.lastError = 'Indexing dispatch failed';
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
   * Dispatch to a specific indexing target
   */
  private async dispatchToIndex(event: OutboxEvent, indexConfig: any): Promise<boolean> {
    const { type, target, mapping } = indexConfig;

    try {
      switch (type) {
        case 'elasticsearch':
          return await this.indexToElasticsearch(event, target, mapping);

        case 'bigquery':
          return await this.indexToBigQuery(event, target, mapping);

        case 'redshift':
          return await this.indexToRedshift(event, target, mapping);

        case 'clickhouse':
          return await this.indexToClickHouse(event, target, mapping);

        case 'kafka':
          return await this.publishToKafka(event, target, mapping);

        case 'webhook':
          return await this.sendToWebhookEndpoint(event, target, mapping);

        default:
          this.logger.warn(`Unknown indexing type: ${type} for event ${event.id}`);
          return false;
      }
    } catch (error) {
      this.logger.error(`Error indexing to ${type} for event ${event.id}`, error);
      return false;
    }
  }

  /**
   * Index to Elasticsearch
   */
  private async indexToElasticsearch(event: OutboxEvent, target: any, mapping: any): Promise<boolean> {
    try {
      const document = this.transformEventForIndex(event, mapping);
      const index = target.index || `bthwani-${event.eventType.toLowerCase()}`;

      this.logger.debug(`Indexing to Elasticsearch: ${index}`);

      // Simulate Elasticsearch indexing
      await this.simulateIndexingCall('Elasticsearch', index, document);

      return true;
    } catch (error) {
      this.logger.error('Elasticsearch indexing failed', error);
      return false;
    }
  }

  /**
   * Index to BigQuery
   */
  private async indexToBigQuery(event: OutboxEvent, target: any, mapping: any): Promise<boolean> {
    try {
      const row = this.transformEventForIndex(event, mapping);
      const table = target.table || `events_${event.eventType.toLowerCase()}`;

      this.logger.debug(`Indexing to BigQuery: ${table}`);

      // Simulate BigQuery insertion
      await this.simulateIndexingCall('BigQuery', table, row);

      return true;
    } catch (error) {
      this.logger.error('BigQuery indexing failed', error);
      return false;
    }
  }

  /**
   * Index to Redshift
   */
  private async indexToRedshift(event: OutboxEvent, target: any, mapping: any): Promise<boolean> {
    try {
      const row = this.transformEventForIndex(event, mapping);
      const table = target.table || `events_${event.eventType.toLowerCase()}`;

      this.logger.debug(`Indexing to Redshift: ${table}`);

      // Simulate Redshift insertion
      await this.simulateIndexingCall('Redshift', table, row);

      return true;
    } catch (error) {
      this.logger.error('Redshift indexing failed', error);
      return false;
    }
  }

  /**
   * Index to ClickHouse
   */
  private async indexToClickHouse(event: OutboxEvent, target: any, mapping: any): Promise<boolean> {
    try {
      const row = this.transformEventForIndex(event, mapping);
      const table = target.table || `events_${event.eventType.toLowerCase()}`;

      this.logger.debug(`Indexing to ClickHouse: ${table}`);

      // Simulate ClickHouse insertion
      await this.simulateIndexingCall('ClickHouse', table, row);

      return true;
    } catch (error) {
      this.logger.error('ClickHouse indexing failed', error);
      return false;
    }
  }

  /**
   * Publish to Kafka
   */
  private async publishToKafka(event: OutboxEvent, target: any, mapping: any): Promise<boolean> {
    try {
      const message = this.transformEventForIndex(event, mapping);
      const topic = target.topic || `bthwani.${event.eventType.toLowerCase()}`;

      this.logger.debug(`Publishing to Kafka: ${topic}`);

      // Simulate Kafka publishing
      await this.simulateIndexingCall('Kafka', topic, message);

      return true;
    } catch (error) {
      this.logger.error('Kafka publishing failed', error);
      return false;
    }
  }

  /**
   * Send to webhook endpoint for indexing
   */
  private async sendToWebhookEndpoint(event: OutboxEvent, target: any, mapping: any): Promise<boolean> {
    try {
      const payload = this.transformEventForIndex(event, mapping);
      const url = target.url;

      this.logger.debug(`Sending to indexing webhook: ${url}`);

      // Simulate webhook call
      await this.simulateIndexingCall('Webhook', url, payload);

      return true;
    } catch (error) {
      this.logger.error('Indexing webhook failed', error);
      return false;
    }
  }

  /**
   * Transform event data according to mapping configuration
   */
  private transformEventForIndex(event: OutboxEvent, mapping: any): any {
    if (!mapping) {
      // Default transformation
      return {
        id: event.id,
        eventType: event.eventType,
        aggregateId: event.aggregateId,
        timestamp: event.createdAt,
        version: event.eventVersion,
        data: event.payload,
        metadata: event.metadata
      };
    }

    // Apply custom mapping
    const transformed: Record<string, unknown> = {};

    for (const [targetField, sourcePath] of Object.entries(mapping)) {
      transformed[targetField] = this.extractValueByPath(event, sourcePath as string);
    }

    return transformed;
  }

  /**
   * Extract value from event using dot notation path
   */
  private extractValueByPath(event: OutboxEvent, path: string): any {
    const parts = path.split('.');
    let current: any = event;

    for (const part of parts) {
      if (current && typeof current === 'object') {
        current = current[part];
      } else {
        return undefined;
      }
    }

    return current;
  }

  /**
   * Simulate indexing API call (replace with actual integrations)
   */
  private async simulateIndexingCall(system: string, target: string, data: any): Promise<void> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 1000));

    // Simulate occasional failures (2% failure rate for indexing - less critical)
    if (Math.random() < 0.02) {
      throw new Error(`${system} indexing temporarily unavailable`);
    }

    this.logger.debug(`${system} indexing successful to ${target}`);
  }
}
