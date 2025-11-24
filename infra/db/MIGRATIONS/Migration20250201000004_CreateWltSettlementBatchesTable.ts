import { Migration } from '@mikro-orm/migrations';

export class Migration20250201000004_CreateWltSettlementBatchesTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE wlt.settlement_batches (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        partner_id UUID REFERENCES shared.users(id),
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_first_approval', 'pending_second_approval', 'approved', 'processing', 'completed', 'failed')),
        total_amount BIGINT NOT NULL DEFAULT 0,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        period_start TIMESTAMPTZ NOT NULL,
        period_end TIMESTAMPTZ NOT NULL,
        first_approver_id UUID REFERENCES shared.users(id),
        first_approved_at TIMESTAMPTZ,
        second_approver_id UUID REFERENCES shared.users(id),
        second_approved_at TIMESTAMPTZ,
        export_file_url VARCHAR(512),
        exported_at TIMESTAMPTZ,
        criteria JSONB,
        metadata JSONB,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX idx_wlt_settlement_batches_status_created ON wlt.settlement_batches(status, created_at);
      CREATE INDEX idx_wlt_settlement_batches_partner_status ON wlt.settlement_batches(partner_id, status);
      CREATE INDEX idx_wlt_settlement_batches_period ON wlt.settlement_batches(period_start, period_end);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS wlt.settlement_batches CASCADE;`);
  }
}
