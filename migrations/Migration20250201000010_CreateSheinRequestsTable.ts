import { Migration } from '@mikro-orm/migrations';

/**
 * Migration20250201000010_CreateSheinRequestsTable
 *
 * Idempotent migration to create shein_requests table for DSH Shein category.
 * This migration is expected to be executed via the deployment pipeline only
 * (not manually in production) and recorded in the DB migrations history
 * under guard `G-DB-MIGRATIONS-IDEMPOTENT`.
 */
export class Migration20250201000010_CreateSheinRequestsTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE IF NOT EXISTS shein_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        region VARCHAR(100),
        city VARCHAR(100),
        address_snapshot JSONB,
        shein_product_url VARCHAR(500) NOT NULL,
        requested_qty INTEGER NOT NULL DEFAULT 1,
        variant_info JSONB,
        ops_estimated_price_yer INTEGER,
        ops_estimated_shipping_yer INTEGER,
        ops_service_fee_yer INTEGER,
        ops_total_estimated_yer INTEGER,
        confirmed_by_user BOOLEAN NOT NULL DEFAULT FALSE,
        confirmed_at TIMESTAMP,
        purchase_reference VARCHAR(255),
        intl_tracking_number VARCHAR(255),
        dsh_order_id VARCHAR(255),
        status VARCHAR(50) NOT NULL DEFAULT 'pending_ops_review' CHECK (status IN (
          'pending_ops_review',
          'awaiting_customer_confirmation',
          'rejected_by_ops',
          'canceled_by_user_before_purchase',
          'confirmed_waiting_purchase',
          'purchased_from_shein',
          'in_international_transit',
          'arrived_local_hub',
          'converted_to_dsh_order',
          'delivered',
          'canceled_supplier_issue'
        )),
        idempotency_key VARCHAR(255),
        ops_notes VARCHAR(500),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_shein_requests_user_status ON shein_requests(user_id, status);
      CREATE INDEX IF NOT EXISTS idx_shein_requests_status ON shein_requests(status);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_shein_requests_idempotency ON shein_requests(idempotency_key) WHERE idempotency_key IS NOT NULL;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`
      DROP INDEX IF EXISTS idx_shein_requests_idempotency;
      DROP INDEX IF EXISTS idx_shein_requests_status;
      DROP INDEX IF EXISTS idx_shein_requests_user_status;
      DROP TABLE IF EXISTS shein_requests;
    `);
  }
}

