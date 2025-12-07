import { Migration } from '@mikro-orm/migrations';

/**
 * Migration: Create CONTROLPLANE service tables
 *
 * This migration creates:
 * 1. control_plane_runtime_vars table (runtime variables)
 * 2. control_plane_feature_flags table (feature flags)
 * 3. control_plane_provider_configs table (provider configurations)
 * 4. control_plane_service_toggles table (service toggles)
 * 5. control_plane_audit_logs table (audit logs)
 * 6. Indexes for performance
 */
export class Migration20250115000006_CreateControlPlaneTables extends Migration {
  async up(): Promise<void> {
    // Create control_plane_runtime_vars table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS control_plane_runtime_vars (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        var_key VARCHAR(255) NOT NULL UNIQUE,
        scope VARCHAR(50) NOT NULL DEFAULT 'GLOBAL',
        default_value TEXT NOT NULL,
        current_value TEXT NOT NULL,
        service_ref VARCHAR(50) NOT NULL,
        description TEXT NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
        sensitivity VARCHAR(50) NOT NULL DEFAULT 'LOW',
        owner_role VARCHAR(50) NOT NULL DEFAULT 'TECH',
        zone_scope VARCHAR(50),
        city_scope VARCHAR(50),
        region_scope VARCHAR(50),
        effective_at TIMESTAMP,
        sunset_at TIMESTAMP,
        ttl_days INTEGER,
        created_by VARCHAR(255) NOT NULL,
        updated_by VARCHAR(255) NOT NULL,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create indexes for control_plane_runtime_vars
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_controlplane_runtime_vars_var_key 
      ON control_plane_runtime_vars(var_key);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_runtime_vars_service_ref 
      ON control_plane_runtime_vars(service_ref);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_runtime_vars_scope 
      ON control_plane_runtime_vars(scope);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_runtime_vars_status 
      ON control_plane_runtime_vars(status);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_runtime_vars_service_scope 
      ON control_plane_runtime_vars(service_ref, scope);
    `);

    // Create control_plane_feature_flags table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS control_plane_feature_flags (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        flag_key VARCHAR(255) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        service_ref VARCHAR(50) NOT NULL,
        enabled BOOLEAN NOT NULL DEFAULT FALSE,
        rollout_percentage INTEGER NOT NULL DEFAULT 0,
        target_users JSONB,
        target_environments JSONB,
        conditions JSONB,
        created_by VARCHAR(255) NOT NULL,
        updated_by VARCHAR(255) NOT NULL,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create indexes for control_plane_feature_flags
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_controlplane_feature_flags_flag_key 
      ON control_plane_feature_flags(flag_key);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_feature_flags_service_ref 
      ON control_plane_feature_flags(service_ref);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_feature_flags_enabled 
      ON control_plane_feature_flags(enabled);
    `);

    // Create control_plane_provider_configs table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS control_plane_provider_configs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        provider_key VARCHAR(255) NOT NULL UNIQUE,
        provider_name VARCHAR(255) NOT NULL,
        provider_type VARCHAR(100) NOT NULL,
        config JSONB NOT NULL,
        enabled BOOLEAN NOT NULL DEFAULT TRUE,
        health_check_url VARCHAR(500),
        fallback_provider VARCHAR(255),
        rate_limit INTEGER,
        created_by VARCHAR(255) NOT NULL,
        updated_by VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create indexes for control_plane_provider_configs
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_controlplane_provider_configs_provider_key 
      ON control_plane_provider_configs(provider_key);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_provider_configs_provider_type 
      ON control_plane_provider_configs(provider_type);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_provider_configs_enabled 
      ON control_plane_provider_configs(enabled);
    `);

    // Create control_plane_service_toggles table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS control_plane_service_toggles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        service_code VARCHAR(50) NOT NULL UNIQUE,
        service_name VARCHAR(255) NOT NULL,
        enabled BOOLEAN NOT NULL DEFAULT TRUE,
        reason TEXT,
        maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
        maintenance_message TEXT,
        created_by VARCHAR(255) NOT NULL,
        updated_by VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create indexes for control_plane_service_toggles
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_controlplane_service_toggles_service_code 
      ON control_plane_service_toggles(service_code);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_service_toggles_enabled 
      ON control_plane_service_toggles(enabled);
    `);

    // Create control_plane_audit_logs table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS control_plane_audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        entity_type VARCHAR(100) NOT NULL,
        entity_id VARCHAR(255) NOT NULL,
        change_type VARCHAR(50) NOT NULL,
        old_value JSONB,
        new_value JSONB,
        reason TEXT,
        approval_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
        approved_by VARCHAR(255),
        approved_at TIMESTAMP,
        stepup_token VARCHAR(500),
        user_id VARCHAR(255) NOT NULL,
        user_role VARCHAR(50) NOT NULL,
        ip_address VARCHAR(50),
        user_agent VARCHAR(500),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create indexes for control_plane_audit_logs
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_controlplane_audit_logs_entity_type_id 
      ON control_plane_audit_logs(entity_type, entity_id);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_audit_logs_user_id 
      ON control_plane_audit_logs(user_id);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_audit_logs_created_at 
      ON control_plane_audit_logs(created_at);
      
      CREATE INDEX IF NOT EXISTS idx_controlplane_audit_logs_approval_status 
      ON control_plane_audit_logs(approval_status);
    `);
  }

  async down(): Promise<void> {
    // Drop tables
    this.addSql(`DROP TABLE IF EXISTS control_plane_audit_logs;`);
    this.addSql(`DROP TABLE IF EXISTS control_plane_service_toggles;`);
    this.addSql(`DROP TABLE IF EXISTS control_plane_provider_configs;`);
    this.addSql(`DROP TABLE IF EXISTS control_plane_feature_flags;`);
    this.addSql(`DROP TABLE IF EXISTS control_plane_runtime_vars;`);
  }
}
