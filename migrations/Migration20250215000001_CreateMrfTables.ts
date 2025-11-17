import { Migration } from '@mikro-orm/migrations';

export class Migration20250215000001_CreateMrfTables extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE IF NOT EXISTS mrf_reports (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL CHECK (type IN ('lost', 'found')),
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'matched', 'claimed', 'recovered', 'closed', 'expired')),
        item_description VARCHAR(500) NOT NULL,
        detailed_description TEXT,
        item_images JSONB,
        location JSONB,
        lost_or_found_date TIMESTAMP,
        contact_phone VARCHAR(255),
        idempotency_key VARCHAR(255),
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        matched_at TIMESTAMP,
        claimed_at TIMESTAMP,
        recovered_at TIMESTAMP,
        expired_at TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_mrf_reports_user_type_status ON mrf_reports(user_id, type, status, created_at);
      CREATE INDEX IF NOT EXISTS idx_mrf_reports_type_status ON mrf_reports(type, status, created_at);
      CREATE INDEX IF NOT EXISTS idx_mrf_reports_idempotency ON mrf_reports(idempotency_key);

      CREATE TABLE IF NOT EXISTS mrf_matches (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        lost_report_id UUID NOT NULL,
        found_report_id UUID NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
        similarity_score DECIMAL(5,2),
        distance_km INTEGER,
        notified_at TIMESTAMP,
        accepted_at TIMESTAMP,
        declined_at TIMESTAMP,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_mrf_matches_lost_report FOREIGN KEY (lost_report_id) REFERENCES mrf_reports(id) ON DELETE CASCADE,
        CONSTRAINT fk_mrf_matches_found_report FOREIGN KEY (found_report_id) REFERENCES mrf_reports(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_mrf_matches_lost_found ON mrf_matches(lost_report_id, found_report_id);
      CREATE INDEX IF NOT EXISTS idx_mrf_matches_lost_status ON mrf_matches(lost_report_id, status);
      CREATE INDEX IF NOT EXISTS idx_mrf_matches_found_status ON mrf_matches(found_report_id, status);

      CREATE TABLE IF NOT EXISTS mrf_claims (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        match_id UUID NOT NULL,
        claimant_id VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'approved', 'rejected', 'completed', 'cancelled')),
        verification_proof TEXT,
        verification_images JSONB,
        verified_by VARCHAR(255),
        verified_at TIMESTAMP,
        approved_at TIMESTAMP,
        completed_at TIMESTAMP,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_mrf_claims_match FOREIGN KEY (match_id) REFERENCES mrf_matches(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_mrf_claims_match_status ON mrf_claims(match_id, status);
      CREATE INDEX IF NOT EXISTS idx_mrf_claims_claimant_status ON mrf_claims(claimant_id, status);

      CREATE TABLE IF NOT EXISTS mrf_chat_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        match_id UUID NOT NULL,
        sender_id VARCHAR(255) NOT NULL,
        encrypted_content TEXT NOT NULL,
        content_hash VARCHAR(255),
        is_read BOOLEAN DEFAULT FALSE,
        read_at TIMESTAMP,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_mrf_chat_messages_match FOREIGN KEY (match_id) REFERENCES mrf_matches(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_mrf_chat_messages_match ON mrf_chat_messages(match_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_mrf_chat_messages_sender ON mrf_chat_messages(sender_id, created_at);

      CREATE TABLE IF NOT EXISTS mrf_audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('report', 'match', 'claim', 'chat_message')),
        entity_id VARCHAR(255) NOT NULL,
        action VARCHAR(50) NOT NULL CHECK (action IN ('create_report', 'update_report', 'close_report', 'expire_report', 'create_match', 'accept_match', 'decline_match', 'expire_match', 'create_claim', 'verify_claim', 'approve_claim', 'reject_claim', 'complete_claim', 'create_message', 'mark_abuse')),
        user_id VARCHAR(255),
        user_email VARCHAR(255),
        old_values JSONB,
        new_values JSONB,
        reason VARCHAR(500),
        ip_address VARCHAR(255),
        user_agent VARCHAR(500),
        trace_id VARCHAR(255),
        request_metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_mrf_audit_logs_entity ON mrf_audit_logs(entity_type, entity_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_mrf_audit_logs_user ON mrf_audit_logs(user_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_mrf_audit_logs_action ON mrf_audit_logs(action, created_at);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`
      DROP TABLE IF EXISTS mrf_audit_logs;
      DROP TABLE IF EXISTS mrf_chat_messages;
      DROP TABLE IF EXISTS mrf_claims;
      DROP TABLE IF EXISTS mrf_matches;
      DROP TABLE IF EXISTS mrf_reports;
    `);
  }
}

