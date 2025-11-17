import { Migration } from '@mikro-orm/migrations';

export class Migration20250215000003_UpdateSndRequestsForSpecializedOnly extends Migration {
  async up(): Promise<void> {
    // Remove instant request related columns and constraints
    this.addSql(`
      -- Drop indexes that reference removed columns
      DROP INDEX IF EXISTS idx_snd_requests_captain;
      DROP INDEX IF EXISTS idx_snd_requests_ledger;
      DROP INDEX IF EXISTS idx_snd_requests_type_status;

      -- Remove columns related to instant requests
      ALTER TABLE snd_requests 
        DROP COLUMN IF EXISTS assigned_captain_id,
        DROP COLUMN IF EXISTS price_min_yer,
        DROP COLUMN IF EXISTS price_max_yer,
        DROP COLUMN IF EXISTS price_final_yer,
        DROP COLUMN IF EXISTS pricing_requires_review,
        DROP COLUMN IF EXISTS close_code,
        DROP COLUMN IF EXISTS close_recipient_name,
        DROP COLUMN IF EXISTS closed_at,
        DROP COLUMN IF EXISTS ledger_transaction_id,
        DROP COLUMN IF EXISTS ledger_entry_type,
        DROP COLUMN IF EXISTS priced_at;

      -- Update type constraint to only allow 'specialized'
      ALTER TABLE snd_requests 
        DROP CONSTRAINT IF EXISTS snd_requests_type_check;
      
      ALTER TABLE snd_requests 
        ADD CONSTRAINT snd_requests_type_check 
        CHECK (type = 'specialized');

      -- Update status constraint to remove instant-only statuses
      ALTER TABLE snd_requests 
        DROP CONSTRAINT IF EXISTS snd_requests_status_check;
      
      ALTER TABLE snd_requests 
        ADD CONSTRAINT snd_requests_status_check 
        CHECK (status IN ('pending', 'routed', 'accepted', 'in_progress', 'completed', 'cancelled', 'escalated', 'disputed'));

      -- Update routing_type constraint to remove 'captain'
      ALTER TABLE snd_requests 
        DROP CONSTRAINT IF EXISTS snd_requests_routing_type_check;
      
      ALTER TABLE snd_requests 
        ADD CONSTRAINT snd_requests_routing_type_check 
        CHECK (routing_type IN ('specialized_provider', 'manual_queue'));

      -- Recreate indexes
      CREATE INDEX IF NOT EXISTS idx_snd_requests_requester ON snd_requests(requester_id, status, created_at);
      CREATE INDEX IF NOT EXISTS idx_snd_requests_category ON snd_requests(category_id, status);
      CREATE INDEX IF NOT EXISTS idx_snd_requests_routing ON snd_requests(routing_type, status);
      CREATE INDEX IF NOT EXISTS idx_snd_requests_provider ON snd_requests(assigned_provider_id, status);
      CREATE INDEX IF NOT EXISTS idx_snd_requests_idempotency ON snd_requests(idempotency_key);
      CREATE INDEX IF NOT EXISTS idx_snd_requests_status_created ON snd_requests(status, created_at);
    `);
  }

  async down(): Promise<void> {
    // Restore instant request related columns (for rollback)
    this.addSql(`
      -- Add back removed columns
      ALTER TABLE snd_requests 
        ADD COLUMN IF NOT EXISTS assigned_captain_id VARCHAR(255),
        ADD COLUMN IF NOT EXISTS price_min_yer INTEGER,
        ADD COLUMN IF NOT EXISTS price_max_yer INTEGER,
        ADD COLUMN IF NOT EXISTS price_final_yer INTEGER,
        ADD COLUMN IF NOT EXISTS pricing_requires_review BOOLEAN DEFAULT FALSE,
        ADD COLUMN IF NOT EXISTS close_code VARCHAR(6),
        ADD COLUMN IF NOT EXISTS close_recipient_name VARCHAR(255),
        ADD COLUMN IF NOT EXISTS closed_at TIMESTAMP,
        ADD COLUMN IF NOT EXISTS ledger_transaction_id UUID,
        ADD COLUMN IF NOT EXISTS ledger_entry_type VARCHAR(255),
        ADD COLUMN IF NOT EXISTS priced_at TIMESTAMP;

      -- Restore type constraint
      ALTER TABLE snd_requests 
        DROP CONSTRAINT IF EXISTS snd_requests_type_check;
      
      ALTER TABLE snd_requests 
        ADD CONSTRAINT snd_requests_type_check 
        CHECK (type IN ('instant', 'specialized'));

      -- Restore status constraint
      ALTER TABLE snd_requests 
        DROP CONSTRAINT IF EXISTS snd_requests_status_check;
      
      ALTER TABLE snd_requests 
        ADD CONSTRAINT snd_requests_status_check 
        CHECK (status IN ('pending', 'pricing_review', 'routed', 'accepted', 'in_progress', 'completed', 'cancelled', 'escalated', 'disputed', 'closed'));

      -- Restore routing_type constraint
      ALTER TABLE snd_requests 
        DROP CONSTRAINT IF EXISTS snd_requests_routing_type_check;
      
      ALTER TABLE snd_requests 
        ADD CONSTRAINT snd_requests_routing_type_check 
        CHECK (routing_type IN ('captain', 'specialized_provider', 'manual_queue'));

      -- Recreate indexes
      CREATE INDEX IF NOT EXISTS idx_snd_requests_captain ON snd_requests(assigned_captain_id, status);
      CREATE INDEX IF NOT EXISTS idx_snd_requests_ledger ON snd_requests(ledger_transaction_id);
      CREATE INDEX IF NOT EXISTS idx_snd_requests_type_status ON snd_requests(type, status, created_at);
    `);
  }
}

