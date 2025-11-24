import { Migration } from '@mikro-orm/migrations';

export class Migration20250120000005_CreateOutboxTables extends Migration {
  async up(): Promise<void> {
    // Define services that need outbox tables
    const services = ['dsh', 'wlt', 'knz', 'amn', 'kwd', 'snd', 'mrf', 'esf', 'arb', 'fin', 'hr'];

    for (const service of services) {
      this.addSql(`
        CREATE TABLE IF NOT EXISTS ${service}.outbox_events (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          aggregate_id UUID NOT NULL,
          event_type VARCHAR(255) NOT NULL,
          event_version INTEGER NOT NULL DEFAULT 1,

          -- Event payload
          payload JSONB NOT NULL,
          metadata JSONB DEFAULT '{}',

          -- Idempotency
          idempotency_key UUID NOT NULL,
          checksum VARCHAR(128) NOT NULL, -- SHA-256 hash of payload for integrity

          -- Processing status
          status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'processed', 'failed', 'dead_letter')),
          retry_count INTEGER NOT NULL DEFAULT 0,
          max_retries INTEGER NOT NULL DEFAULT 3,

          -- Error handling
          last_error TEXT,
          last_error_at TIMESTAMPTZ,
          next_retry_at TIMESTAMPTZ,

          -- Processing timestamps
          processed_at TIMESTAMPTZ,
          locked_at TIMESTAMPTZ,
          locked_by VARCHAR(255), -- Worker instance identifier

          -- Timestamps
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

          UNIQUE(idempotency_key)
        );

        -- Indexes for efficient querying
        CREATE INDEX IF NOT EXISTS idx_${service}_outbox_events_aggregate_id ON ${service}.outbox_events(aggregate_id);
        CREATE INDEX IF NOT EXISTS idx_${service}_outbox_events_event_type ON ${service}.outbox_events(event_type);
        CREATE INDEX IF NOT EXISTS idx_${service}_outbox_events_status ON ${service}.outbox_events(status);
        CREATE INDEX IF NOT EXISTS idx_${service}_outbox_events_created_at ON ${service}.outbox_events(created_at);
        CREATE INDEX IF NOT EXISTS idx_${service}_outbox_events_next_retry_at ON ${service}.outbox_events(next_retry_at);
        CREATE INDEX IF NOT EXISTS idx_${service}_outbox_events_locked_at ON ${service}.outbox_events(locked_at);

        -- Composite indexes for common queries
        CREATE INDEX IF NOT EXISTS idx_${service}_outbox_events_status_created ON ${service}.outbox_events(status, created_at) WHERE status IN ('pending', 'failed');
        CREATE INDEX IF NOT EXISTS idx_${service}_outbox_events_locked_by_locked_at ON ${service}.outbox_events(locked_by, locked_at) WHERE locked_by IS NOT NULL;
      `);
    }

    // Create a shared outbox for cross-service events if needed
    this.addSql(`
      CREATE TABLE IF NOT EXISTS shared.outbox_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        aggregate_id UUID NOT NULL,
        event_type VARCHAR(255) NOT NULL,
        event_version INTEGER NOT NULL DEFAULT 1,
        source_service VARCHAR(50) NOT NULL, -- Which service originated this event

        -- Event payload
        payload JSONB NOT NULL,
        metadata JSONB DEFAULT '{}',

        -- Idempotency
        idempotency_key UUID NOT NULL,
        checksum VARCHAR(128) NOT NULL,

        -- Processing status
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'processed', 'failed', 'dead_letter')),
        retry_count INTEGER NOT NULL DEFAULT 0,
        max_retries INTEGER NOT NULL DEFAULT 3,

        -- Error handling
        last_error TEXT,
        last_error_at TIMESTAMPTZ,
        next_retry_at TIMESTAMPTZ,

        -- Processing timestamps
        processed_at TIMESTAMPTZ,
        locked_at TIMESTAMPTZ,
        locked_by VARCHAR(255),

        -- Timestamps
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        UNIQUE(idempotency_key)
      );

      -- Indexes for shared outbox
      CREATE INDEX IF NOT EXISTS idx_shared_outbox_events_source_service ON shared.outbox_events(source_service);
      CREATE INDEX IF NOT EXISTS idx_shared_outbox_events_aggregate_id ON shared.outbox_events(aggregate_id);
      CREATE INDEX IF NOT EXISTS idx_shared_outbox_events_event_type ON shared.outbox_events(event_type);
      CREATE INDEX IF NOT EXISTS idx_shared_outbox_events_status ON shared.outbox_events(status);
      CREATE INDEX IF NOT EXISTS idx_shared_outbox_events_created_at ON shared.outbox_events(created_at);
      CREATE INDEX IF NOT EXISTS idx_shared_outbox_events_next_retry_at ON shared.outbox_events(next_retry_at);
      CREATE INDEX IF NOT EXISTS idx_shared_outbox_events_locked_at ON shared.outbox_events(locked_at);
      CREATE INDEX IF NOT EXISTS idx_shared_outbox_events_status_created ON shared.outbox_events(status, created_at) WHERE status IN ('pending', 'failed');
      CREATE INDEX IF NOT EXISTS idx_shared_outbox_events_locked_by_locked_at ON shared.outbox_events(locked_by, locked_at) WHERE locked_by IS NOT NULL;
    `);

    // Create dead letter queue table for failed events
    this.addSql(`
      CREATE TABLE IF NOT EXISTS shared.dead_letter_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        original_event_id UUID NOT NULL,
        source_service VARCHAR(50) NOT NULL,
        event_type VARCHAR(255) NOT NULL,

        -- Original event data
        payload JSONB NOT NULL,
        metadata JSONB,

        -- Failure information
        failure_reason TEXT NOT NULL,
        failure_count INTEGER NOT NULL DEFAULT 1,
        first_failed_at TIMESTAMPTZ NOT NULL,
        last_failed_at TIMESTAMPTZ NOT NULL,

        -- Resolution
        resolution_status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (resolution_status IN ('pending', 'resolved', 'ignored', 'requeued')),
        resolved_by UUID REFERENCES shared.users(id),
        resolved_at TIMESTAMPTZ,
        resolution_notes TEXT,

        -- Timestamps
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      -- Indexes for dead letter queue
      CREATE INDEX IF NOT EXISTS idx_shared_dead_letter_events_source_service ON shared.dead_letter_events(source_service);
      CREATE INDEX IF NOT EXISTS idx_shared_dead_letter_events_event_type ON shared.dead_letter_events(event_type);
      CREATE INDEX IF NOT EXISTS idx_shared_dead_letter_events_resolution_status ON shared.dead_letter_events(resolution_status);
      CREATE INDEX IF NOT EXISTS idx_shared_dead_letter_events_first_failed_at ON shared.dead_letter_events(first_failed_at);
    `);
  }

  async down(): Promise<void> {
    // Drop dead letter queue first
    this.addSql(`DROP TABLE IF EXISTS shared.dead_letter_events CASCADE;`);

    // Drop shared outbox
    this.addSql(`DROP TABLE IF EXISTS shared.outbox_events CASCADE;`);

    // Drop service-specific outbox tables
    const services = ['dsh', 'wlt', 'knz', 'amn', 'kwd', 'snd', 'mrf', 'esf', 'arb', 'fin', 'hr'];
    for (const service of services) {
      this.addSql(`DROP TABLE IF EXISTS ${service}.outbox_events CASCADE;`);
    }
  }
}
