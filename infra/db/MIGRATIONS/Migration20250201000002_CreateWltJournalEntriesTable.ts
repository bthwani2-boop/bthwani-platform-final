import { Migration } from '@mikro-orm/migrations';

export class Migration20250201000002_CreateWltJournalEntriesTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE wlt.journal_entries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id UUID NOT NULL REFERENCES wlt.wallet_accounts(id) ON DELETE CASCADE,
        entry_type VARCHAR(20) NOT NULL CHECK (entry_type IN ('debit', 'credit')),
        category VARCHAR(50) NOT NULL,
        amount BIGINT NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        transaction_ref VARCHAR(255),
        service_ref VARCHAR(64),
        batch_id UUID,
        status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'posted', 'reversed', 'failed')),
        metadata JSONB,
        description TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        posted_at TIMESTAMPTZ,
        reversed_at TIMESTAMPTZ
      );

      CREATE INDEX idx_wlt_journal_entries_account_created ON wlt.journal_entries(account_id, created_at);
      CREATE INDEX idx_wlt_journal_entries_transaction_type ON wlt.journal_entries(transaction_ref, entry_type);
      CREATE INDEX idx_wlt_journal_entries_service_category ON wlt.journal_entries(service_ref, category);
      CREATE INDEX idx_wlt_journal_entries_batch ON wlt.journal_entries(batch_id);
      CREATE INDEX idx_wlt_journal_entries_created_at ON wlt.journal_entries(created_at);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS wlt.journal_entries CASCADE;`);
  }
}
