import { Migration } from '@mikro-orm/migrations';

export class Migration20250221000000_CreateArbTables extends Migration {
  async up(): Promise<void> {
    // ARB Offers
    this.addSql(`
      CREATE TABLE IF NOT EXISTS arb_offers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        partner_id VARCHAR(255) NOT NULL,
        title_ar VARCHAR(500) NOT NULL,
        title_en VARCHAR(500) NOT NULL,
        description_ar TEXT,
        description_en TEXT,
        images JSONB NOT NULL DEFAULT '[]',
        price JSONB NOT NULL,
        deposit_amount JSONB NOT NULL,
        category_id UUID,
        subcategory_id UUID,
        region_code VARCHAR(50),
        location JSONB,
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'expired', 'deleted')),
        deposit_policy VARCHAR(50) NOT NULL DEFAULT 'full_refund' CHECK (deposit_policy IN ('full_refund', 'partial_refund', 'no_refund')),
        release_days INTEGER,
        slots JSONB,
        calendar_config JSONB,
        published_at TIMESTAMP,
        idempotency_key UUID,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_arb_offers_partner_status ON arb_offers(partner_id, status, created_at);
      CREATE INDEX IF NOT EXISTS idx_arb_offers_category ON arb_offers(category_id, subcategory_id, status);
      CREATE INDEX IF NOT EXISTS idx_arb_offers_region ON arb_offers(region_code, status);
      CREATE INDEX IF NOT EXISTS idx_arb_offers_idempotency ON arb_offers(idempotency_key);
    `);

    // ARB Bookings
    this.addSql(`
      CREATE TABLE IF NOT EXISTS arb_bookings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        offer_id UUID NOT NULL,
        customer_id VARCHAR(255) NOT NULL,
        partner_id VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'attended', 'no_show', 'cancelled', 'completed', 'disputed', 'resolved')),
        escrow_status VARCHAR(50) NOT NULL DEFAULT 'hold' CHECK (escrow_status IN ('hold', 'released', 'partial_release', 'refunded', 'captured', 'on_dispute')),
        escrow_transaction_id VARCHAR(255),
        deposit_amount JSONB NOT NULL,
        final_amount JSONB,
        slot JSONB,
        customer_notes TEXT,
        partner_notes TEXT,
        is_escalated BOOLEAN NOT NULL DEFAULT false,
        escalated_by VARCHAR(255),
        escalated_at TIMESTAMP,
        idempotency_key UUID,
        confirmed_at TIMESTAMP,
        attended_at TIMESTAMP,
        cancelled_at TIMESTAMP,
        cancelled_reason TEXT,
        completed_at TIMESTAMP,
        dispute_reason TEXT,
        dispute_resolved_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_arb_bookings_customer ON arb_bookings(customer_id, status, created_at);
      CREATE INDEX IF NOT EXISTS idx_arb_bookings_partner ON arb_bookings(partner_id, status, created_at);
      CREATE INDEX IF NOT EXISTS idx_arb_bookings_offer ON arb_bookings(offer_id, status);
      CREATE INDEX IF NOT EXISTS idx_arb_bookings_idempotency ON arb_bookings(idempotency_key);
      CREATE INDEX IF NOT EXISTS idx_arb_bookings_escrow ON arb_bookings(escrow_transaction_id);
    `);

    // ARB Booking Chat Messages
    this.addSql(`
      CREATE TABLE IF NOT EXISTS arb_booking_chat_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        booking_id UUID NOT NULL,
        sender_id VARCHAR(255) NOT NULL,
        sender_type VARCHAR(50) NOT NULL CHECK (sender_type IN ('customer', 'partner', 'system')),
        message_text TEXT NOT NULL,
        is_read BOOLEAN NOT NULL DEFAULT false,
        read_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_arb_chat_booking ON arb_booking_chat_messages(booking_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_arb_chat_sender ON arb_booking_chat_messages(sender_id, created_at);
    `);

    // ARB Booking Amendments
    this.addSql(`
      CREATE TABLE IF NOT EXISTS arb_booking_amendments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        booking_id UUID NOT NULL,
        amendment_type VARCHAR(50) NOT NULL CHECK (amendment_type IN ('reschedule', 'price_change', 'cancel', 'other')),
        requested_by VARCHAR(255) NOT NULL,
        requested_by_type VARCHAR(50) NOT NULL CHECK (requested_by_type IN ('customer', 'partner')),
        reason TEXT,
        old_value JSONB,
        new_value JSONB,
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
        approved_by VARCHAR(255),
        approved_at TIMESTAMP,
        rejected_reason TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_arb_amendments_booking ON arb_booking_amendments(booking_id, status, created_at);
      CREATE INDEX IF NOT EXISTS idx_arb_amendments_requested ON arb_booking_amendments(requested_by, status);
    `);

    // ARB Config
    this.addSql(`
      CREATE TABLE IF NOT EXISTS arb_config (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        key VARCHAR(255) UNIQUE NOT NULL,
        value JSONB NOT NULL,
        scope VARCHAR(50) NOT NULL DEFAULT 'global' CHECK (scope IN ('global', 'partner', 'category')),
        scope_ref VARCHAR(255),
        description TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_arb_config_key ON arb_config(key, is_active);
      CREATE INDEX IF NOT EXISTS idx_arb_config_scope ON arb_config(scope, scope_ref);
    `);

    // ARB Audit Logs
    this.addSql(`
      CREATE TABLE IF NOT EXISTS arb_audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        entity_type VARCHAR(50) NOT NULL,
        entity_id UUID NOT NULL,
        action VARCHAR(50) NOT NULL,
        actor_id VARCHAR(255) NOT NULL,
        actor_type VARCHAR(50) NOT NULL,
        changes JSONB,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_arb_audit_entity ON arb_audit_logs(entity_type, entity_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_arb_audit_actor ON arb_audit_logs(actor_id, created_at);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS arb_audit_logs CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS arb_config CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS arb_booking_amendments CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS arb_booking_chat_messages CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS arb_bookings CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS arb_offers CASCADE;`);
  }
}

