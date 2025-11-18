import { Migration } from '@mikro-orm/migrations';

export class Migration20250220000002_CreateAssetsTables extends Migration {
  async up(): Promise<void> {
    // Assets
    this.addSql(`
      CREATE TABLE IF NOT EXISTS assets_assets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        asset_code VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL CHECK (category IN ('laptop', 'phone', 'vehicle', 'furniture', 'equipment', 'other')),
        purchase_date DATE NOT NULL,
        purchase_cost BIGINT NOT NULL,
        useful_life_months INTEGER NOT NULL,
        residual_value BIGINT NOT NULL DEFAULT 0,
        status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disposed', 'under_repair', 'retired')),
        ledger_account_cost_id UUID,
        ledger_account_depr_id UUID,
        description TEXT,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_assets_assets_asset_code ON assets_assets(asset_code);
      CREATE INDEX IF NOT EXISTS idx_assets_assets_category_status ON assets_assets(category, status);
    `);

    // Asset Assignments
    this.addSql(`
      CREATE TABLE IF NOT EXISTS assets_assignments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        asset_id UUID NOT NULL REFERENCES assets_assets(id) ON DELETE CASCADE,
        employee_id UUID,
        department VARCHAR(100),
        assigned_from DATE NOT NULL,
        assigned_to DATE,
        status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'returned')),
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_assets_assignments_asset_assigned_from ON assets_assignments(asset_id, assigned_from);
      CREATE INDEX IF NOT EXISTS idx_assets_assignments_employee_id ON assets_assignments(employee_id);
    `);

    // Depreciation Entries
    this.addSql(`
      CREATE TABLE IF NOT EXISTS assets_depreciation_entries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        asset_id UUID NOT NULL REFERENCES assets_assets(id) ON DELETE CASCADE,
        period VARCHAR(7) NOT NULL,
        amount BIGINT NOT NULL,
        journal_entry_id UUID,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(asset_id, period)
      );

      CREATE INDEX IF NOT EXISTS idx_assets_depreciation_entries_asset_period ON assets_depreciation_entries(asset_id, period);
      CREATE INDEX IF NOT EXISTS idx_assets_depreciation_entries_period ON assets_depreciation_entries(period);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS assets_depreciation_entries CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS assets_assignments CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS assets_assets CASCADE;`);
  }
}

