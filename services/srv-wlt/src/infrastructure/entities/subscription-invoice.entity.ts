import { Entity, PrimaryKey, Property, Index, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum InvoiceStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum InvoicePaymentMethod {
  WALLET_BALANCE = 'wallet_balance',
  SETTLEMENT_DEDUCTION = 'settlement_deduction',
  BANK_TRANSFER = 'bank_transfer',
}

@Entity({ tableName: 'wlt.subscription_invoices' })
@Index({ properties: ['subscription_id', 'status'] })
@Index({ properties: ['partner_id', 'status'] })
@Index({
  name: 'subscription_invoice_invoice_number_unique',
  properties: ['invoice_number'],
  unique: true,
})
@Index({ properties: ['period_start', 'period_end'] })
@Index({ properties: ['due_date'] })
@Index({ properties: ['created_at'] })
export class SubscriptionInvoiceEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'uuid' })
  subscription_id!: string;

  @Property({ type: 'varchar', length: 255 })
  partner_id!: string;

  @Property({ type: 'varchar', length: 64, unique: true })
  invoice_number!: string;

  @Property({ type: 'date' })
  period_start!: Date;

  @Property({ type: 'date' })
  period_end!: Date;

  @Property({ type: 'bigint' })
  amount!: number;

  @Property({ type: 'varchar', length: 3, default: 'YER' })
  currency: string = 'YER';

  @Property({ type: 'bigint', default: 0 })
  paid_amount: number = 0;

  @Enum(() => InvoiceStatus)
  status: InvoiceStatus = InvoiceStatus.DRAFT;

  @Enum({ items: () => InvoicePaymentMethod, nullable: true })
  payment_method?: InvoicePaymentMethod;

  @Property({ type: 'date', nullable: true })
  due_date?: Date;

  @Property({ type: 'date', nullable: true })
  paid_at?: Date;

  @Property({ type: 'varchar', length: 255, nullable: true })
  payment_reference?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  bank_reference?: string;

  @Property({ type: 'uuid', nullable: true })
  ledger_transaction_id?: string;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'jsonb', nullable: true })
  line_items?: Array<{
    description: string;
    amount: number;
    quantity?: number;
  }>;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}
