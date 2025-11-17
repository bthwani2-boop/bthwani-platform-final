import { Migration } from '@mikro-orm/migrations';

/**
 * Migration: Create wlt_subscription_invoices table for subscription invoices
 * 
 * This migration creates the subscription invoices table to store invoice data
 * for partner subscriptions including billing periods, amounts, payment status,
 * and ledger transaction references.
 */
export class Migration20250217000002_CreateWltSubscriptionInvoicesTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE wlt_subscription_invoices (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        subscription_id UUID NOT NULL,
        partner_id VARCHAR(255) NOT NULL,
        invoice_number VARCHAR(64) NOT NULL UNIQUE,
        period_start DATE NOT NULL,
        period_end DATE NOT NULL,
        amount BIGINT NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        paid_amount BIGINT NOT NULL DEFAULT 0,
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'paid', 'overdue', 'cancelled', 'refunded')),
        payment_method VARCHAR(50) CHECK (payment_method IN ('wallet_balance', 'settlement_deduction', 'bank_transfer')),
        due_date DATE,
        paid_at DATE,
        payment_reference VARCHAR(255),
        bank_reference VARCHAR(255),
        ledger_transaction_id UUID,
        description TEXT,
        line_items JSONB,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_wlt_subscription_invoices_subscription FOREIGN KEY (subscription_id) REFERENCES wlt_subscriptions(id) ON DELETE CASCADE
      );

      CREATE INDEX idx_wlt_subscription_invoices_subscription_status ON wlt_subscription_invoices(subscription_id, status);
      CREATE INDEX idx_wlt_subscription_invoices_partner_status ON wlt_subscription_invoices(partner_id, status);
      CREATE INDEX idx_wlt_subscription_invoices_invoice_number ON wlt_subscription_invoices(invoice_number);
      CREATE INDEX idx_wlt_subscription_invoices_period ON wlt_subscription_invoices(period_start, period_end);
      CREATE INDEX idx_wlt_subscription_invoices_due_date ON wlt_subscription_invoices(due_date);
      CREATE INDEX idx_wlt_subscription_invoices_created_at ON wlt_subscription_invoices(created_at);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS wlt_subscription_invoices CASCADE;`);
  }
}

