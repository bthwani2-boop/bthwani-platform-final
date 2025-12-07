import { Migration } from '@mikro-orm/migrations';

/**
 * Migration: Add PostGIS support to ESF service
 *
 * This migration:
 * 1. Enables PostGIS extension
 * 2. Adds geometry columns for location data
 * 3. Creates GIST indexes for spatial queries
 * 4. Migrates existing JSONB location data to PostGIS geometry
 */
export class Migration20250115000004_AddPostGisToEsf extends Migration {
  async up(): Promise<void> {
    // Enable PostGIS extension
    this.addSql(`CREATE EXTENSION IF NOT EXISTS postgis;`);

    // Add geometry columns
    this.addSql(`
      -- Add geometry column to esf_requests
      ALTER TABLE esf_requests 
      ADD COLUMN IF NOT EXISTS location_geom GEOMETRY(Point, 4326);
      
      -- Add geometry column to esf_donor_profiles
      ALTER TABLE esf_donor_profiles 
      ADD COLUMN IF NOT EXISTS location_geom GEOMETRY(Point, 4326);
    `);

    // Migrate existing JSONB location data to PostGIS geometry
    this.addSql(`
      -- Migrate esf_requests location JSONB to geometry
      UPDATE esf_requests 
      SET location_geom = ST_SetSRID(
        ST_MakePoint(
          (location->>'lon')::float,
          (location->>'lat')::float
        ),
        4326
      )
      WHERE location IS NOT NULL 
        AND location->>'lat' IS NOT NULL 
        AND location->>'lon' IS NOT NULL
        AND location_geom IS NULL;
      
      -- Migrate esf_donor_profiles location JSONB to geometry
      UPDATE esf_donor_profiles 
      SET location_geom = ST_SetSRID(
        ST_MakePoint(
          (location->>'lon')::float,
          (location->>'lat')::float
        ),
        4326
      )
      WHERE location IS NOT NULL 
        AND location->>'lat' IS NOT NULL 
        AND location->>'lon' IS NOT NULL
        AND location_geom IS NULL;
    `);

    // Create GIST indexes for spatial queries
    this.addSql(`
      -- GIST index on esf_requests location_geom
      CREATE INDEX IF NOT EXISTS idx_esf_requests_location_gist 
      ON esf_requests USING GIST (location_geom)
      WHERE location_geom IS NOT NULL;
      
      -- GIST index on esf_donor_profiles location_geom
      CREATE INDEX IF NOT EXISTS idx_esf_donor_profiles_location_gist 
      ON esf_donor_profiles USING GIST (location_geom)
      WHERE location_geom IS NOT NULL;
    `);

    // Create function to automatically update geometry when JSONB location changes
    this.addSql(`
      CREATE OR REPLACE FUNCTION update_esf_request_location_geom()
      RETURNS TRIGGER AS $$
      BEGIN
        IF NEW.location IS NOT NULL 
          AND NEW.location->>'lat' IS NOT NULL 
          AND NEW.location->>'lon' IS NOT NULL THEN
          NEW.location_geom = ST_SetSRID(
            ST_MakePoint(
              (NEW.location->>'lon')::float,
              (NEW.location->>'lat')::float
            ),
            4326
          );
        ELSE
          NEW.location_geom = NULL;
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
      
      CREATE OR REPLACE FUNCTION update_esf_donor_location_geom()
      RETURNS TRIGGER AS $$
      BEGIN
        IF NEW.location IS NOT NULL 
          AND NEW.location->>'lat' IS NOT NULL 
          AND NEW.location->>'lon' IS NOT NULL THEN
          NEW.location_geom = ST_SetSRID(
            ST_MakePoint(
              (NEW.location->>'lon')::float,
              (NEW.location->>'lat')::float
            ),
            4326
          );
        ELSE
          NEW.location_geom = NULL;
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    // Create triggers to keep geometry in sync with JSONB
    this.addSql(`
      DROP TRIGGER IF EXISTS trigger_esf_requests_location_geom ON esf_requests;
      CREATE TRIGGER trigger_esf_requests_location_geom
      BEFORE INSERT OR UPDATE OF location ON esf_requests
      FOR EACH ROW
      EXECUTE FUNCTION update_esf_request_location_geom();
      
      DROP TRIGGER IF EXISTS trigger_esf_donor_location_geom ON esf_donor_profiles;
      CREATE TRIGGER trigger_esf_donor_location_geom
      BEFORE INSERT OR UPDATE OF location ON esf_donor_profiles
      FOR EACH ROW
      EXECUTE FUNCTION update_esf_donor_location_geom();
    `);
  }

  async down(): Promise<void> {
    // Drop triggers
    this.addSql(`
      DROP TRIGGER IF EXISTS trigger_esf_requests_location_geom ON esf_requests;
      DROP TRIGGER IF EXISTS trigger_esf_donor_location_geom ON esf_donor_profiles;
    `);

    // Drop functions
    this.addSql(`
      DROP FUNCTION IF EXISTS update_esf_request_location_geom();
      DROP FUNCTION IF EXISTS update_esf_donor_location_geom();
    `);

    // Drop indexes
    this.addSql(`
      DROP INDEX IF EXISTS idx_esf_requests_location_gist;
      DROP INDEX IF EXISTS idx_esf_donor_profiles_location_gist;
    `);

    // Drop geometry columns
    this.addSql(`
      ALTER TABLE esf_requests DROP COLUMN IF EXISTS location_geom;
      ALTER TABLE esf_donor_profiles DROP COLUMN IF EXISTS location_geom;
    `);

    // Note: We don't drop PostGIS extension as it might be used by other services
  }
}
