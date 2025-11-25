import { Migration } from '@mikro-orm/migrations';

export class Migration20250220000000_CreateFinTables extends Migration {
  async up(): Promise<void> {
    // Ledger Accounts
    this.addSql(`
      CREATE TABLE IF NOT EXISTS fin.ledger_accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code VARCHAR(20) UNIQUE NOT NULL,
        name_ar VARCHAR(255) NOT NULL,
        name_en VARCHAR(255) NOT NULL,SH
        type VARCHAR(50) NOT NULL CHECK (type IN ('asset', 'liability', 'equity', 'revenue', 'expense', 'contra_asset', 'off_balance')),
        parent_id UUID REFERENCES fin.ledger_accounts(id) ON DELETE SET NULL,
        is_postable BOOLEAN NOT NULL DEFAULT true,
        dimension_tags JSONB,
        description TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_fin_ledger_accounts_code ON fin.ledger_accounts(code);
      CREATE INDEX IF NOT EXISTS idx_fin_ledger_accounts_parent_id ON fin.ledger_accounts(parent_id);
      CREATE INDEX IF NOT EXISTS idx_fin_ledger_accounts_type_postable ON fin.ledger_accounts(type, is_postable);
    `);

    // Journal Entries
    this.addSql(`
      CREATE TABLE IF NOT EXISTS fin.journal_entries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        entry_no VARCHAR(50) UNIQUE NOT NULL,
        date DATE NOT NULL,
        source VARCHAR(50) NOT NULL CHECK (source IN ('DSH', 'AMN', 'KNZ', 'WLT', 'Payroll', 'Asset', 'Manual', 'Reconciliation')),
        source_ref VARCHAR(255),
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'posted', 'reversed')),
        description TEXT,
        created_by UUID NOT NULL,
        approved_by UUID,
        approved_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_fin_journal_entries_entry_no ON fin.journal_entries(entry_no);
      CREATE INDEX IF NOT EXISTS idx_fin_journal_entries_date_status ON fin.journal_entries(date, status);
      CREATE INDEX IF NOT EXISTS idx_fin_journal_entries_source_ref ON fin.journal_entries(source, source_ref);
      CREATE INDEX IF NOT EXISTS idx_fin_journal_entries_created_by ON fin.journal_entries(created_by);
    `);

    // Journal Lines
    this.addSql(`
      CREATE TABLE IF NOT EXISTS fin.journal_lines (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        journal_entry_id UUID NOT NULL REFERENCES fin.journal_entries(id) ON DELETE CASCADE,
        line_number INTEGER NOT NULL,
        ledger_account_id UUID NOT NULL REFERENCES fin.ledger_accounts(id),
        debit BIGINT NOT NULL DEFAULT 0,
        credit BIGINT NOT NULL DEFAULT 0,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        dimension_tags JSONB,
        description TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(journal_entry_id, line_number)
      );

      CREATE INDEX IF NOT EXISTS idx_fin_journal_lines_journal_entry_id ON fin.journal_lines(journal_entry_id, line_number);
      CREATE INDEX IF NOT EXISTS idx_fin_journal_lines_ledger_account_id ON fin.journal_lines(ledger_account_id);
    `);

    // Parties
    this.addSql(`
      CREATE TABLE IF NOT EXISTS fin.parties (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        type VARCHAR(50) NOT NULL CHECK (type IN ('vendor', 'captain', 'employee', 'bank', 'provider', 'customer')),
        name VARCHAR(255) NOT NULL,
        name_ar VARCHAR(255),
        external_ref VARCHAR(255),
        default_ledger_account_id UUID REFERENCES fin.ledger_accounts(id),
        contact_info JSONB,
        bank_details JSONB,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_fin_parties_type_external_ref ON fin.parties(type, external_ref);
      CREATE INDEX IF NOT EXISTS idx_fin_parties_name ON fin.parties(name);
    `);

    // Bank Transfers
    this.addSql(`
      CREATE TABLE IF NOT EXISTS fin.bank_transfers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        settlement_batch_id UUID,
        party_id UUID REFERENCES fin.parties(id),
        bank_account_ref VARCHAR(255),
        amount BIGINT NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'failed', 'cancelled')),
        value_date DATE,
        evidence_file VARCHAR(255),
        notes TEXT,
        created_by UUID NOT NULL,
        approved_by_first UUID,
        approved_by_second UUID,
        approved_at TIMESTAMPTZ,
        processed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_fin_bank_transfers_settlement_batch_id ON fin.bank_transfers(settlement_batch_id);
      CREATE INDEX IF NOT EXISTS idx_fin_bank_transfers_party_id ON fin.bank_transfers(party_id);
      CREATE INDEX IF NOT EXISTS idx_fin_bank_transfers_status_value_date ON fin.bank_transfers(status, value_date);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS fin.bank_transfers CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS fin.parties CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS fin.journal_lines CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS fin.journal_entries CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS fin.ledger_accounts CASCADE;`);
  }
}
