import { Migration } from '@mikro-orm/migrations';

export class Migration20250201000008_CreateWltPaymentIntentsTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE wlt_payment_intents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        status VARCHAR(50) NOT NULL DEFAULT 'requires_payment_method',
        amount BIGINT NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        order_reference VARCHAR(64) NOT NULL,
        customer_id VARCHAR(64),
        provider_code VARCHAR(64),
        provider_intent_id VARCHAR(64),
        metadata JSONB,
        provider_response JSONB,
        client_secret VARCHAR(255),
        next_action JSONB,
        reconciliation_reference VARCHAR(255),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX idx_wlt_payment_intents_status ON wlt_payment_intents(status);
      CREATE INDEX idx_wlt_payment_intents_order_reference ON wlt_payment_intents(order_reference);
      CREATE INDEX idx_wlt_payment_intents_customer_id ON wlt_payment_intents(customer_id);
      CREATE INDEX idx_wlt_payment_intents_created_at ON wlt_payment_intents(created_at);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS wlt_payment_intents CASCADE;`);
  }
}

