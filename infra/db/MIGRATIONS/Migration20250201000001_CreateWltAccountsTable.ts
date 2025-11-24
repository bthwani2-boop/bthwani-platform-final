import { Migration } from '@mikro-orm/migrations';

export class Migration20250201000001_CreateWltAccountsTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE wlt.wallet_accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        account_type VARCHAR(50) NOT NULL CHECK (account_type IN ('customer', 'captain', 'partner', 'system')),
        owner_id UUID REFERENCES shared.users(id),
        service_ref VARCHAR(64),
        status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'frozen', 'closed')),
        balance BIGINT NOT NULL DEFAULT 0,
        available_balance BIGINT NOT NULL DEFAULT 0,
        limits JSONB,
        attributes JSONB,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX idx_wlt_wallet_accounts_type_status ON wlt.wallet_accounts(account_type, status);
      CREATE INDEX idx_wlt_wallet_accounts_owner_type ON wlt.wallet_accounts(owner_id, account_type);
      CREATE INDEX idx_wlt_wallet_accounts_created_at ON wlt.wallet_accounts(created_at);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS wlt.wallet_accounts CASCADE;`);
  }
}
