import { Entity, PrimaryKey, Property, Enum, JsonType } from '@mikro-orm/core';

export enum OutboxEventStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  PROCESSED = 'processed',
  FAILED = 'failed',
  DEAD_LETTER = 'dead_letter',
}

/**
 * Outbox Event Entity
 *
 * Represents events to be published via the Outbox Pattern.
 * Each service has its own outbox_events table for loose coupling.
 */
@Entity({ tableName: 'outbox_events' })
export class OutboxEvent {
  @PrimaryKey({ type: 'uuid' })
  id: string;

  @Property({ type: 'uuid' })
  aggregateId: string;

  @Property({ length: 255 })
  eventType: string;

  @Property({ default: 1 })
  eventVersion: number = 1;

  @Property({ type: JsonType })
  payload: any;

  @Property({ type: JsonType, nullable: true })
  metadata?: any;

  // Idempotency fields
  @Property({ type: 'uuid', unique: true })
  idempotencyKey: string;

  @Property({ length: 128 })
  checksum: string; // SHA-256 hash of payload for integrity

  // Processing status
  @Enum({ items: () => OutboxEventStatus, default: OutboxEventStatus.PENDING })
  status: OutboxEventStatus = OutboxEventStatus.PENDING;

  @Property({ default: 0 })
  retryCount: number = 0;

  @Property({ default: 3 })
  maxRetries: number = 3;

  // Error handling
  @Property({ length: 500, nullable: true })
  lastError?: string;

  @Property({ nullable: true })
  lastErrorAt?: Date;

  @Property({ nullable: true })
  nextRetryAt?: Date;

  // Processing timestamps
  @Property({ nullable: true })
  processedAt?: Date;

  @Property({ nullable: true })
  lockedAt?: Date | null;

  @Property({ length: 255, nullable: true })
  lockedBy?: string | null; // Worker instance identifier

  // Audit timestamps
  @Property()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  constructor(
    aggregateId: string,
    eventType: string,
    payload: any,
    idempotencyKey: string,
    checksum: string,
  ) {
    this.aggregateId = aggregateId;
    this.eventType = eventType;
    this.payload = payload;
    this.idempotencyKey = idempotencyKey;
    this.checksum = checksum;
  }

  /**
   * Check if event is ready for retry
   */
  isReadyForRetry(): boolean {
    return (
      this.status === OutboxEventStatus.FAILED &&
      this.retryCount < this.maxRetries &&
      (!this.nextRetryAt || this.nextRetryAt <= new Date())
    );
  }

  /**
   * Check if event should be moved to dead letter queue
   */
  shouldMoveToDeadLetter(): boolean {
    return this.retryCount >= this.maxRetries && this.status === OutboxEventStatus.FAILED;
  }

  /**
   * Calculate next retry time with exponential backoff
   */
  calculateNextRetryTime(): Date {
    const backoffMs = Math.min(1000 * Math.pow(2, this.retryCount), 300000); // Max 5 minutes
    return new Date(Date.now() + backoffMs);
  }

  /**
   * Mark event as processing
   */
  markAsProcessing(workerId: string) {
    this.status = OutboxEventStatus.PROCESSING;
    this.lockedAt = new Date();
    this.lockedBy = workerId;
    this.updatedAt = new Date();
  }

  /**
   * Mark event as processed
   */
  markAsProcessed() {
    this.status = OutboxEventStatus.PROCESSED;
    this.processedAt = new Date();
    this.lockedAt = null;
    this.lockedBy = null;
    this.updatedAt = new Date();
  }

  /**
   * Mark event as failed and schedule retry
   */
  markAsFailed(error: string) {
    this.status = OutboxEventStatus.FAILED;
    this.lastError = error;
    this.lastErrorAt = new Date();
    this.retryCount++;
    this.lockedAt = null;
    this.lockedBy = null;

    if (this.retryCount < this.maxRetries) {
      this.nextRetryAt = this.calculateNextRetryTime();
    }

    this.updatedAt = new Date();
  }

  /**
   * Mark event for dead letter queue
   */
  markAsDeadLetter() {
    this.status = OutboxEventStatus.DEAD_LETTER;
    this.lockedAt = null;
    this.lockedBy = null;
    this.updatedAt = new Date();
  }
}
