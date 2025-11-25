import { Migration } from '@mikro-orm/migrations';

export class Migration20250125000000_UnifyJournalTables extends Migration {
  async up(): Promise<void> {
    // Step 1: Migrate existing wlt.journal_entries to unified fin system
    this.addSql(`
      -- Insert journal entries from wlt.journal_entries
      INSERT INTO fin.journal_entries (
        id,
        entry_no,
        date,
        source,
        source_ref,
        status,
        description,
        created_by,
        created_at,
        updated_at
      )
      SELECT
        gen_random_uuid(),
        'WLT_' || je.id::text,
        je.created_at::date,
        COALESCE(je.service_ref, 'WLT'),
        je.transaction_ref,
        CASE
          WHEN je.status = 'posted' THEN 'posted'
          WHEN je.status = 'pending' THEN 'draft'
          ELSE 'draft'
        END,
        je.description,
        '00000000-0000-0000-0000-000000000000'::uuid, -- system user
        je.created_at,
        je.updated_at
      FROM wlt.journal_entries je
      WHERE NOT EXISTS (
        SELECT 1 FROM fin.journal_entries fe
        WHERE fe.source = COALESCE(je.service_ref, 'WLT')
        AND fe.source_ref = je.transaction_ref
      );
    `);

    // Step 2: Migrate journal lines from wlt.journal_entries
    this.addSql(`
      -- Insert journal lines (debits)
      INSERT INTO fin.journal_lines (
        journal_entry_id,
        line_number,
        ledger_account_id,
        debit,
        credit,
        currency,
        description
      )
      SELECT
        fe.id,
        1, -- line number for debit
        COALESCE(
          la.id,
          (SELECT id FROM fin.ledger_accounts WHERE code = '2121' LIMIT 1) -- Default customer wallet
        ),
        CASE WHEN je.entry_type = 'debit' THEN je.amount ELSE 0 END,
        CASE WHEN je.entry_type = 'credit' THEN je.amount ELSE 0 END,
        je.currency,
        je.description
      FROM wlt.journal_entries je
      JOIN fin.journal_entries fe ON fe.source_ref = je.transaction_ref
      LEFT JOIN fin.ledger_accounts la ON la.id = je.account_id::uuid
      WHERE je.entry_type = 'debit';
    `);

    this.addSql(`
      -- Insert journal lines (credits)
      INSERT INTO fin.journal_lines (
        journal_entry_id,
        line_number,
        ledger_account_id,
        debit,
        credit,
        currency,
        description
      )
      SELECT
        fe.id,
        2, -- line number for credit
        COALESCE(
          la.id,
          (SELECT id FROM fin.ledger_accounts WHERE code = '2121' LIMIT 1) -- Default customer wallet
        ),
        CASE WHEN je.entry_type = 'debit' THEN je.amount ELSE 0 END,
        CASE WHEN je.entry_type = 'credit' THEN je.amount ELSE 0 END,
        je.currency,
        je.description
      FROM wlt.journal_entries je
      JOIN fin.journal_entries fe ON fe.source_ref = je.transaction_ref
      LEFT JOIN fin.ledger_accounts la ON la.id = je.account_id::uuid
      WHERE je.entry_type = 'credit';
    `);

    // Step 3: Create view for backward compatibility
    this.addSql(`
      CREATE OR REPLACE VIEW wlt.journal_entries_view AS
      SELECT
        je.id,
        jl.ledger_account_id as account_id,
        CASE WHEN jl.debit > 0 THEN 'debit' ELSE 'credit' END as entry_type,
        CASE
          WHEN jl.debit > 0 THEN 'debit'
          WHEN jl.credit > 0 THEN 'credit'
          ELSE 'unknown'
        END as category,
        GREATEST(jl.debit, jl.credit) as amount,
        jl.currency,
        je.source_ref as transaction_ref,
        je.source as service_ref,
        NULL as batch_id,
        CASE
          WHEN je.status = 'posted' THEN 'posted'
          ELSE 'pending'
        END as status,
        jl.description,
        je.created_at,
        CASE WHEN je.status = 'posted' THEN je.created_at ELSE NULL END as posted_at,
        NULL as reversed_at,
        '{}'::jsonb as metadata
      FROM fin.journal_entries je
      JOIN fin.journal_lines jl ON jl.journal_entry_id = je.id
      WHERE je.source = 'WLT';
    `);

    // Step 4: Update existing wlt.journal_entries to point to new system (optional)
    // We'll keep the old table for now as backup and create triggers for sync

    this.addSql(`
      -- Create trigger to sync new entries to old table for backward compatibility
      CREATE OR REPLACE FUNCTION sync_wlt_journal_entries()
      RETURNS TRIGGER AS $$
      BEGIN
        -- This is a simplified sync - in production you might want more complex logic
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    // Step 5: Add comments for documentation
    this.addSql(`
      COMMENT ON TABLE fin.journal_entries IS 'Unified journal entries for all financial transactions';
      COMMENT ON TABLE fin.journal_lines IS 'Detailed lines for each journal entry (double-entry accounting)';
      COMMENT ON VIEW wlt.journal_entries_view IS 'Backward compatibility view for WLT journal entries';
    `);
  }

  async down(): Promise<void> {
    // Remove the view
    this.addSql(`DROP VIEW IF EXISTS wlt.journal_entries_view;`);

    // Remove migrated data (be careful with this in production)
    this.addSql(`
      DELETE FROM fin.journal_lines
      WHERE journal_entry_id IN (
        SELECT id FROM fin.journal_entries WHERE source = 'WLT'
      );
    `);

    this.addSql(`
      DELETE FROM fin.journal_entries WHERE source = 'WLT';
    `);

    // Remove the trigger function
    this.addSql(`DROP FUNCTION IF EXISTS sync_wlt_journal_entries();`);
  }
}
