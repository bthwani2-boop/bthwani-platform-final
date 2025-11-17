import { Entity, PrimaryKey, Property, Index, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum SubscriptionStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  SUSPENDED = 'suspended',
  PENDING = 'pending',
}

export enum SubscriptionBillingCycle {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
}

export enum SubscriptionPaymentMethod {
  WALLET_BALANCE = 'wallet_balance',
  SETTLEMENT_DEDUCTION = 'settlement_deduction',
  BANK_TRANSFER = 'bank_transfer',
}

@Entity({ tableName: 'wlt_subscriptions' })
@Index({ properties: ['partner_id', 'status'] })
@Index({ properties: ['partner_id', 'plan_code'] })
@Index({ properties: ['next_billing_date'] })
@Index({ properties: ['created_at'] })
export class SubscriptionEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  partner_id!: string;

  @Property({ type: 'varchar', length: 64 })
  plan_code!: string;

  @Property({ type: 'varchar', length: 255 })
  plan_name!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  plan_name_ar?: string;

  @Enum(() => SubscriptionBillingCycle)
  billing_cycle!: SubscriptionBillingCycle;

  @Property({ type: 'bigint' })
  price_amount!: number;

  @Property({ type: 'varchar', length: 3, default: 'YER' })
  currency: string = 'YER';

  @Enum(() => SubscriptionStatus)
  status: SubscriptionStatus = SubscriptionStatus.PENDING;

  @Enum(() => SubscriptionPaymentMethod)
  payment_method!: SubscriptionPaymentMethod;

  @Property({ type: 'date' })
  start_date!: Date;

  @Property({ type: 'date', nullable: true })
  end_date?: Date;

  @Property({ type: 'date', nullable: true })
  cancelled_at?: Date;

  @Property({ type: 'date', nullable: true })
  next_billing_date?: Date;

  @Property({ type: 'date', nullable: true })
  last_billed_date?: Date;

  @Property({ type: 'jsonb', nullable: true })
  plan_benefits?: string[];

  @Property({ type: 'jsonb', nullable: true })
  commission_config?: {
    base_commission_pct?: number;
    default_commission_pct_without_plan?: number;
    commission_discount_pct?: number;
  };

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'boolean', default: true })
  auto_renew: boolean = true;

  @Property({ type: 'varchar', length: 500, nullable: true })
  cancellation_reason?: string;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

