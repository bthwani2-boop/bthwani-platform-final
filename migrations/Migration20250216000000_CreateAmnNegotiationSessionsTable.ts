import { Migration } from '@mikro-orm/migrations';

export class Migration20250216000000_CreateAmnNegotiationSessionsTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE IF NOT EXISTS amn_negotiation_sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id VARCHAR(255) NOT NULL,
        offer_id VARCHAR(255) NOT NULL,
        captain_id VARCHAR(255) NOT NULL,
        passenger_id VARCHAR(255) NOT NULL,
        base_fare_yer DECIMAL(10, 2) NOT NULL,
        current_round INTEGER NOT NULL DEFAULT 0,
        max_rounds INTEGER NOT NULL,
        round_timeout_seconds INTEGER NOT NULL,
        min_percentage INTEGER NOT NULL,
        max_percentage INTEGER NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'expired', 'completed')),
        rounds JSONB,
        final_fare_yer DECIMAL(10, 2),
        current_round_expires_at TIMESTAMP,
        idempotency_key VARCHAR(255),
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_amn_negotiation_sessions_trip ON amn_negotiation_sessions(trip_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_amn_negotiation_sessions_offer ON amn_negotiation_sessions(offer_id);
      CREATE INDEX IF NOT EXISTS idx_amn_negotiation_sessions_captain ON amn_negotiation_sessions(captain_id, status);
      CREATE INDEX IF NOT EXISTS idx_amn_negotiation_sessions_passenger ON amn_negotiation_sessions(passenger_id, status);
      CREATE INDEX IF NOT EXISTS idx_amn_negotiation_sessions_status ON amn_negotiation_sessions(status, current_round_expires_at);
      CREATE INDEX IF NOT EXISTS idx_amn_negotiation_sessions_idempotency ON amn_negotiation_sessions(idempotency_key);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`
      DROP INDEX IF EXISTS idx_amn_negotiation_sessions_idempotency;
      DROP INDEX IF EXISTS idx_amn_negotiation_sessions_status;
      DROP INDEX IF EXISTS idx_amn_negotiation_sessions_passenger;
      DROP INDEX IF EXISTS idx_amn_negotiation_sessions_captain;
      DROP INDEX IF EXISTS idx_amn_negotiation_sessions_offer;
      DROP INDEX IF EXISTS idx_amn_negotiation_sessions_trip;
      DROP TABLE IF EXISTS amn_negotiation_sessions;
    `);
  }
}

