-- Migration: Update snd_requests for specialized services only
-- Date: 2025-01-15
-- Description: Remove instant request related columns and constraints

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

