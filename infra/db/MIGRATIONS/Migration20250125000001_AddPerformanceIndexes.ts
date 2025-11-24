import { Migration } from '@mikro-orm/migrations';

export class Migration20250125000001_AddPerformanceIndexes extends Migration {
  async up(): Promise<void> {
    // Performance indexes for DSH service
    this.addSql(`
      -- Orders table indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsh_orders_status_created_at
      ON dsh.orders (status, created_at DESC)
      WHERE status IN ('pending', 'confirmed', 'preparing', 'ready', 'assigned');

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsh_orders_customer_status
      ON dsh.orders (customer_id, status, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsh_orders_store_status
      ON dsh.orders (store_id, status, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsh_orders_captain_status
      ON dsh.orders (captain_id, status, created_at DESC)
      WHERE captain_id IS NOT NULL;

      -- Deliveries table indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsh_deliveries_status_created_at
      ON dsh.deliveries (status, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsh_deliveries_captain_status
      ON dsh.deliveries (captain_id, status, created_at DESC);

      -- Chat messages indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsh_order_chat_order_created
      ON dsh.order_chat_messages (order_id, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dsh_order_chat_sender_type
      ON dsh.order_chat_messages (sender_id, sender_type, created_at DESC);
    `);

    // Performance indexes for WLT service
    this.addSql(`
      -- Wallet accounts indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_wlt_accounts_owner_type_status
      ON wlt.wallet_accounts (owner_id, account_type, status)
      WHERE status = 'active';

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_wlt_accounts_type_status
      ON wlt.wallet_accounts (account_type, status, created_at DESC);

      -- Journal entries indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_wlt_journal_account_date
      ON wlt.journal_entries (account_id, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_wlt_journal_status_date
      ON wlt.journal_entries (status, created_at DESC)
      WHERE status IN ('pending', 'posted');

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_wlt_journal_transaction_status
      ON wlt.journal_entries (transaction_ref, status);

      -- Holds indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_wlt_holds_account_status
      ON wlt.holds (account_id, status, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_wlt_holds_expires_at
      ON wlt.holds (expires_at)
      WHERE status = 'active' AND expires_at IS NOT NULL;
    `);

    // Performance indexes for AMN service
    this.addSql(`
      -- Trips indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_amn_trips_status_created
      ON amn.trips (status, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_amn_trips_passenger_status
      ON amn.trips (passenger_id, status, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_amn_trips_captain_status
      ON amn.trips (captain_id, status, created_at DESC)
      WHERE captain_id IS NOT NULL;

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_amn_trips_location_status
      ON amn.trips (pickup_lat, pickup_lng, status)
      WHERE status IN ('pending', 'accepted');

      -- Trip negotiations indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_amn_negotiations_trip_status
      ON amn.trip_negotiations (trip_id, status, created_at DESC);
    `);

    // Performance indexes for KNZ service
    this.addSql(`
      -- Listings indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_knz_listings_category_status
      ON knz.listings (category_id, status, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_knz_listings_seller_status
      ON knz.listings (seller_id, status, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_knz_listings_location_status
      ON knz.listings (location_lat, location_lng, status)
      WHERE status = 'active';

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_knz_listings_price_status
      ON knz.listings (price, status, created_at DESC);

      -- Reviews indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_knz_reviews_listing_rating
      ON knz.reviews (listing_id, rating, created_at DESC);
    `);

    // General performance indexes
    this.addSql(`
      -- Shared users indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shared_users_phone_verified
      ON shared.users (phone, email_verified, phone_verified)
      WHERE status = 'active';

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shared_users_type_status
      ON shared.users (user_type, status, created_at DESC);

      -- Sessions/audit indexes
      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_entity_action
      ON wlt.audit_logs (entity_type, action, created_at DESC);

      CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_user_action
      ON wlt.audit_logs (user_id, action, created_at DESC);
    `);

    // Add comments for documentation
    this.addSql(`
      COMMENT ON INDEX idx_dsh_orders_status_created_at IS 'Performance index for order status queries';
      COMMENT ON INDEX idx_wlt_journal_account_date IS 'Performance index for wallet balance calculations';
      COMMENT ON INDEX idx_amn_trips_location_status IS 'Performance index for location-based trip queries';
      COMMENT ON INDEX idx_knz_listings_location_status IS 'Performance index for location-based listing searches';
    `);
  }

  async down(): Promise<void> {
    // Drop indexes (be careful in production)
    this.addSql(`
      -- DSH indexes
      DROP INDEX IF EXISTS idx_dsh_orders_status_created_at;
      DROP INDEX IF EXISTS idx_dsh_orders_customer_status;
      DROP INDEX IF EXISTS idx_dsh_orders_store_status;
      DROP INDEX IF EXISTS idx_dsh_orders_captain_status;
      DROP INDEX IF EXISTS idx_dsh_deliveries_status_created_at;
      DROP INDEX IF EXISTS idx_dsh_deliveries_captain_status;
      DROP INDEX IF EXISTS idx_dsh_order_chat_order_created;
      DROP INDEX IF EXISTS idx_dsh_order_chat_sender_type;

      -- WLT indexes
      DROP INDEX IF EXISTS idx_wlt_accounts_owner_type_status;
      DROP INDEX IF EXISTS idx_wlt_accounts_type_status;
      DROP INDEX IF EXISTS idx_wlt_journal_account_date;
      DROP INDEX IF EXISTS idx_wlt_journal_status_date;
      DROP INDEX IF EXISTS idx_wlt_journal_transaction_status;
      DROP INDEX IF EXISTS idx_wlt_holds_account_status;
      DROP INDEX IF EXISTS idx_wlt_holds_expires_at;

      -- AMN indexes
      DROP INDEX IF EXISTS idx_amn_trips_status_created;
      DROP INDEX IF EXISTS idx_amn_trips_passenger_status;
      DROP INDEX IF EXISTS idx_amn_trips_captain_status;
      DROP INDEX IF EXISTS idx_amn_trips_location_status;
      DROP INDEX IF EXISTS idx_amn_negotiations_trip_status;

      -- KNZ indexes
      DROP INDEX IF EXISTS idx_knz_listings_category_status;
      DROP INDEX IF EXISTS idx_knz_listings_seller_status;
      DROP INDEX IF EXISTS idx_knz_listings_location_status;
      DROP INDEX IF EXISTS idx_knz_listings_price_status;
      DROP INDEX IF EXISTS idx_knz_reviews_listing_rating;

      -- General indexes
      DROP INDEX IF EXISTS idx_shared_users_phone_verified;
      DROP INDEX IF EXISTS idx_shared_users_type_status;
      DROP INDEX IF EXISTS idx_audit_logs_entity_action;
      DROP INDEX IF EXISTS idx_audit_logs_user_action;
    `);
  }
}
