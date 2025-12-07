import { Migration } from '@mikro-orm/migrations';

/**
 * Migration: Create ASSETS service tables
 *
 * This migration creates:
 * 1. assets_assets table (fixed assets)
 * 2. assets_assignments table (asset assignments)
 * 3. assets_depreciation_entries table (depreciation entries)
 * 4. Indexes for performance
 */
export class Migration20250115000005_CreateAssetsTables extends Migration {
  async up(): Promise<void> {
    // Create assets_assets table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS assets_assets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        asset_code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL,
        purchase_date DATE NOT NULL,
        purchase_cost BIGINT NOT NULL,
        useful_life_months INTEGER NOT NULL,
        residual_value BIGINT NOT NULL DEFAULT 0,
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        ledger_account_cost_id UUID,
        ledger_account_depr_id UUID,
        description TEXT,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create indexes for assets_assets
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_assets_assets_category_status 
      ON assets_assets(category, status);
      
      CREATE INDEX IF NOT EXISTS idx_assets_assets_asset_code 
      ON assets_assets(asset_code);
      
      CREATE INDEX IF NOT EXISTS idx_assets_assets_purchase_date 
      ON assets_assets(purchase_date);
      
      CREATE INDEX IF NOT EXISTS idx_assets_assets_status 
      ON assets_assets(status);
    `);

    // Create assets_assignments table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS assets_assignments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        asset_id UUID NOT NULL,
        employee_id UUID,
        department VARCHAR(100),
        assigned_from DATE NOT NULL,
        assigned_to DATE,
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_assets_assignments_asset 
          FOREIGN KEY (asset_id) 
          REFERENCES assets_assets(id) 
          ON DELETE CASCADE
      );
    `);

    // Create indexes for assets_assignments
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_assets_assignments_asset_id 
      ON assets_assignments(asset_id);
      
      CREATE INDEX IF NOT EXISTS idx_assets_assignments_employee_id 
      ON assets_assignments(employee_id);
      
      CREATE INDEX IF NOT EXISTS idx_assets_assignments_asset_employee 
      ON assets_assignments(asset_id, employee_id);
      
      CREATE INDEX IF NOT EXISTS idx_assets_assignments_status 
      ON assets_assignments(status);
    `);

    // Create assets_depreciation_entries table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS assets_depreciation_entries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        asset_id UUID NOT NULL,
        period VARCHAR(7) NOT NULL,
        amount BIGINT NOT NULL,
        journal_entry_id UUID,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_assets_depreciation_asset 
          FOREIGN KEY (asset_id) 
          REFERENCES assets_assets(id) 
          ON DELETE CASCADE,
        CONSTRAINT uk_assets_depreciation_asset_period 
          UNIQUE (asset_id, period)
      );
    `);

    // Create indexes for assets_depreciation_entries
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_assets_depreciation_asset_id 
      ON assets_depreciation_entries(asset_id);
      
      CREATE INDEX IF NOT EXISTS idx_assets_depreciation_period 
      ON assets_depreciation_entries(period);
      
      CREATE INDEX IF NOT EXISTS idx_assets_depreciation_asset_period 
      ON assets_depreciation_entries(asset_id, period);
    `);
  }

  async down(): Promise<void> {
    // Drop tables in reverse order (due to foreign keys)
    this.addSql(`DROP TABLE IF EXISTS assets_depreciation_entries;`);
    this.addSql(`DROP TABLE IF EXISTS assets_assignments;`);
    this.addSql(`DROP TABLE IF EXISTS assets_assets;`);
  }
}
