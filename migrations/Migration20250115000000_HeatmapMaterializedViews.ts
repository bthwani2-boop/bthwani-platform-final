import { Migration } from '@mikro-orm/migrations';

/**
 * Migration: Create Materialized Views for Heatmap
 *
 * This migration creates Materialized Views for heatmap data aggregation:
 * - heatmap_tiles_demand: Aggregated order data by tile
 * - heatmap_tiles_supply: Aggregated captain data by tile
 *
 * These views are refreshed periodically (every 5 minutes by default)
 * to ensure performance (G-BAR-PERF≤150ms guard).
 */
export class Migration20250115000000_HeatmapMaterializedViews extends Migration {
  async up(): Promise<void> {
    // Helper function to calculate tile_id from lat/lng
    // Tile size: 500m (configurable via VAR_HEATMAP_TILE_SIZE_M)
    this.addSql(`
      CREATE OR REPLACE FUNCTION calculate_tile_id(lat DOUBLE PRECISION, lng DOUBLE PRECISION, tile_size_m INTEGER DEFAULT 500)
      RETURNS TEXT AS $$
      DECLARE
        -- Approximate meters per degree (at equator)
        meters_per_degree_lat CONSTANT DOUBLE PRECISION := 111320.0;
        meters_per_degree_lng CONSTANT DOUBLE PRECISION := 111320.0 * COS(RADIANS(lat));
        tile_size_deg_lat DOUBLE PRECISION;
        tile_size_deg_lng DOUBLE PRECISION;
        tile_lat INTEGER;
        tile_lng INTEGER;
      BEGIN
        tile_size_deg_lat := tile_size_m / meters_per_degree_lat;
        tile_size_deg_lng := tile_size_m / meters_per_degree_lng;
        tile_lat := FLOOR(lat / tile_size_deg_lat);
        tile_lng := FLOOR(lng / tile_size_deg_lng);
        RETURN 'tile_' || tile_lat || '_' || tile_lng;
      END;
      $$ LANGUAGE plpgsql IMMUTABLE;
    `);

    // Materialized View: Demand (Orders) by Tile
    this.addSql(`
      CREATE MATERIALIZED VIEW IF NOT EXISTS heatmap_tiles_demand AS
      SELECT
        calculate_tile_id(
          COALESCE(o.delivery_lat, o.store_lat),
          COALESCE(o.delivery_lng, o.store_lng),
          500
        ) AS tile_id,
        DATE_TRUNC('15 minutes', o.created_at) AS time_bucket,
        o.service_code,
        COUNT(*) AS total_orders,
        COUNT(*) FILTER (WHERE o.status = 'pending') AS pending_orders,
        COUNT(*) FILTER (WHERE o.status = 'accepted' OR o.status = 'preparing' OR o.status = 'ready') AS in_progress_orders,
        COUNT(*) FILTER (WHERE o.status = 'completed') AS completed_orders,
        COUNT(*) FILTER (WHERE o.status = 'cancelled') AS cancelled_orders,
        COUNT(*) FILTER (WHERE o.service_code = 'DSH') AS dsh_orders,
        COUNT(*) FILTER (WHERE o.service_code = 'AMN') AS amn_orders,
        MIN(o.created_at) AS first_order_at,
        MAX(o.created_at) AS last_order_at
      FROM orders o
      WHERE o.created_at >= NOW() - INTERVAL '7 days'
        AND (o.delivery_lat IS NOT NULL OR o.store_lat IS NOT NULL)
        AND (o.delivery_lng IS NOT NULL OR o.store_lng IS NOT NULL)
      GROUP BY
        tile_id,
        time_bucket,
        o.service_code;
    `);

    // Indexes for performance
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_heatmap_tiles_demand_tile_time 
      ON heatmap_tiles_demand(tile_id, time_bucket);
      
      CREATE INDEX IF NOT EXISTS idx_heatmap_tiles_demand_service 
      ON heatmap_tiles_demand(service_code);
      
      CREATE INDEX IF NOT EXISTS idx_heatmap_tiles_demand_time_bucket 
      ON heatmap_tiles_demand(time_bucket);
    `);

    // Materialized View: Supply (Captains) by Tile
    this.addSql(`
      CREATE MATERIALIZED VIEW IF NOT EXISTS heatmap_tiles_supply AS
      SELECT
        calculate_tile_id(ca.lat, ca.lng, 500) AS tile_id,
        DATE_TRUNC('15 minutes', ca.updated_at) AS time_bucket,
        ca.service_code,
        COUNT(DISTINCT ca.captain_id) AS total_captains,
        COUNT(DISTINCT ca.captain_id) FILTER (WHERE ca.status = 'online' AND ca.available = true) AS available_captains,
        COUNT(DISTINCT ca.captain_id) FILTER (WHERE ca.status = 'online' AND ca.available = false) AS busy_captains,
        COUNT(DISTINCT ca.captain_id) FILTER (WHERE ca.status = 'offline') AS offline_captains,
        COUNT(DISTINCT ca.captain_id) FILTER (WHERE ca.service_code = 'DSH') AS dsh_captains,
        COUNT(DISTINCT ca.captain_id) FILTER (WHERE ca.service_code = 'AMN') AS amn_captains,
        MIN(ca.updated_at) AS first_seen_at,
        MAX(ca.updated_at) AS last_seen_at
      FROM captain_availability ca
      WHERE ca.updated_at >= NOW() - INTERVAL '7 days'
        AND ca.lat IS NOT NULL
        AND ca.lng IS NOT NULL
      GROUP BY
        tile_id,
        time_bucket,
        ca.service_code;
    `);

    // Indexes for performance
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_heatmap_tiles_supply_tile_time 
      ON heatmap_tiles_supply(tile_id, time_bucket);
      
      CREATE INDEX IF NOT EXISTS idx_heatmap_tiles_supply_service 
      ON heatmap_tiles_supply(service_code);
      
      CREATE INDEX IF NOT EXISTS idx_heatmap_tiles_supply_time_bucket 
      ON heatmap_tiles_supply(time_bucket);
    `);

    // Function to refresh Materialized Views
    this.addSql(`
      CREATE OR REPLACE FUNCTION refresh_heatmap_materialized_views()
      RETURNS VOID AS $$
      BEGIN
        REFRESH MATERIALIZED VIEW CONCURRENTLY heatmap_tiles_demand;
        REFRESH MATERIALIZED VIEW CONCURRENTLY heatmap_tiles_supply;
      END;
      $$ LANGUAGE plpgsql;
    `);

    // Create a scheduled job (using pg_cron if available, otherwise manual refresh)
    // Note: This requires pg_cron extension
    this.addSql(`
      -- Schedule refresh every 5 minutes (if pg_cron is available)
      -- SELECT cron.schedule('refresh-heatmap-views', '*/5 * * * *', 'SELECT refresh_heatmap_materialized_views()');
      -- 
      -- For now, refresh manually or via application scheduler
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP MATERIALIZED VIEW IF EXISTS heatmap_tiles_supply CASCADE;`);
    this.addSql(`DROP MATERIALIZED VIEW IF EXISTS heatmap_tiles_demand CASCADE;`);
    this.addSql(`DROP FUNCTION IF EXISTS refresh_heatmap_materialized_views() CASCADE;`);
    this.addSql(
      `DROP FUNCTION IF EXISTS calculate_tile_id(DOUBLE PRECISION, DOUBLE PRECISION, INTEGER) CASCADE;`,
    );
  }
}
