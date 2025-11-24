import { Migration } from '@mikro-orm/migrations';

export class Migration20250201000003_CreateWltHoldsTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE wlt.holds (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id UUID NOT NULL REFERENCES wlt.wallet_accounts(id) ON DELETE CASCADE,
        status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'released', 'captured', 'forfeited', 'expired')),
        amount BIGINT NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        external_ref VARCHAR(255) NOT NULL,
        service_ref VARCHAR(64) NOT NULL,
        release_rules JSONB,
        metadata JSONB,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        released_at TIMESTAMPTZ,
        captured_at TIMESTAMPTZ,
        forfeited_at TIMESTAMPTZ
      );

      CREATE INDEX idx_wlt_holds_account_status ON wlt.holds(account_id, status);
      CREATE INDEX idx_wlt_holds_external_service ON wlt.holds(external_ref, service_ref);
      CREATE INDEX idx_wlt_holds_created_at ON wlt.holds(created_at);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS wlt.holds CASCADE;`);
  }
}
