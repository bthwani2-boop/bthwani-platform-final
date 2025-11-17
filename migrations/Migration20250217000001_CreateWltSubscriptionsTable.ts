import { Migration } from '@mikro-orm/migrations';

/**
 * Migration: Create wlt_subscriptions table for Partner Pro subscriptions
 * 
 * This migration creates the subscriptions table to store partner subscription data
 * including plan information, billing cycles, payment methods, and subscription status.
 */
export class Migration20250217000001_CreateWltSubscriptionsTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE wlt_subscriptions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        partner_id VARCHAR(255) NOT NULL,
        plan_code VARCHAR(64) NOT NULL,
        plan_name VARCHAR(255) NOT NULL,
        plan_name_ar VARCHAR(255),
        billing_cycle VARCHAR(50) NOT NULL CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly')),
        price_amount BIGINT NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('active', 'expired', 'cancelled', 'suspended', 'pending')),
        payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('wallet_balance', 'settlement_deduction', 'bank_transfer')),
        start_date DATE NOT NULL,
        end_date DATE,
        cancelled_at DATE,
        next_billing_date DATE,
        last_billed_date DATE,
        plan_benefits JSONB,
        commission_config JSONB,
        metadata JSONB,
        auto_renew BOOLEAN NOT NULL DEFAULT TRUE,
        cancellation_reason VARCHAR(500),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX idx_wlt_subscriptions_partner_status ON wlt_subscriptions(partner_id, status);
      CREATE INDEX idx_wlt_subscriptions_partner_plan ON wlt_subscriptions(partner_id, plan_code);
      CREATE INDEX idx_wlt_subscriptions_next_billing_date ON wlt_subscriptions(next_billing_date);
      CREATE INDEX idx_wlt_subscriptions_created_at ON wlt_subscriptions(created_at);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS wlt_subscriptions CASCADE;`);
  }
}

