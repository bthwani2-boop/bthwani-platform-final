import { Entity, PrimaryKey, Property, Index, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum PaymentIntentStatus {
  REQUIRES_PAYMENT_METHOD = 'requires_payment_method',
  REQUIRES_ACTION = 'requires_action',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  CANCELED = 'canceled',
}

@Entity({ tableName: 'wlt_payment_intents' })
@Index({ properties: ['status'] })
@Index({ properties: ['order_reference'] })
@Index({ properties: ['customer_id'] })
@Index({ properties: ['created_at'] })
export class PaymentIntentEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Enum(() => PaymentIntentStatus)
  status: PaymentIntentStatus = PaymentIntentStatus.REQUIRES_PAYMENT_METHOD;

  @Property({ type: 'bigint' })
  amount!: number;

  @Property({ type: 'varchar', length: 3, default: 'YER' })
  currency: string = 'YER';

  @Property({ type: 'varchar', length: 64 })
  order_reference!: string;

  @Property({ type: 'varchar', length: 64, nullable: true })
  customer_id?: string;

  @Property({ type: 'varchar', length: 64, nullable: true })
  provider_code?: string;

  @Property({ type: 'varchar', length: 64, nullable: true })
  provider_intent_id?: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'jsonb', nullable: true })
  provider_response?: Record<string, unknown>;

  @Property({ type: 'varchar', length: 255, nullable: true })
  client_secret?: string;

  @Property({ type: 'jsonb', nullable: true })
  next_action?: {
    type: string;
    data?: Record<string, unknown>;
  };

  @Property({ type: 'varchar', length: 255, nullable: true })
  reconciliation_reference?: string;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

