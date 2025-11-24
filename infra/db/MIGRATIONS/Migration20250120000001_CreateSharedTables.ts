import { Migration } from '@mikro-orm/migrations';

export class Migration20250120000001_CreateSharedTables extends Migration {
  async up(): Promise<void> {
    // Users table - core user identity
    this.addSql(`
      CREATE TABLE IF NOT EXISTS shared.users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        phone VARCHAR(20) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE,
        email_verified BOOLEAN NOT NULL DEFAULT false,
        phone_verified BOOLEAN NOT NULL DEFAULT false,
        status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned', 'pending_verification')),
        user_type VARCHAR(50) NOT NULL DEFAULT 'customer' CHECK (user_type IN ('customer', 'captain', 'partner', 'employee', 'admin')),
        external_id VARCHAR(255), -- For integration with external systems
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_login_at TIMESTAMPTZ,
        deleted_at TIMESTAMPTZ
      );

      CREATE INDEX IF NOT EXISTS idx_shared_users_phone ON shared.users(phone);
      CREATE INDEX IF NOT EXISTS idx_shared_users_email ON shared.users(email);
      CREATE INDEX IF NOT EXISTS idx_shared_users_status ON shared.users(status);
      CREATE INDEX IF NOT EXISTS idx_shared_users_user_type ON shared.users(user_type);
      CREATE INDEX IF NOT EXISTS idx_shared_users_created_at ON shared.users(created_at DESC);
    `);

    // Profiles table - extended user information
    this.addSql(`
      CREATE TABLE IF NOT EXISTS shared.profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES shared.users(id) ON DELETE CASCADE,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        display_name VARCHAR(255),
        avatar_url VARCHAR(500),
        language VARCHAR(10) NOT NULL DEFAULT 'ar',
        timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Aden',
        preferences JSONB DEFAULT '{}',
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(user_id)
      );

      CREATE INDEX IF NOT EXISTS idx_shared_profiles_user_id ON shared.profiles(user_id);
      CREATE INDEX IF NOT EXISTS idx_shared_profiles_display_name ON shared.profiles(display_name);
    `);

    // Roles table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS shared.roles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) UNIQUE NOT NULL,
        name_ar VARCHAR(100) NOT NULL,
        name_en VARCHAR(100) NOT NULL,
        description TEXT,
        is_system_role BOOLEAN NOT NULL DEFAULT false,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_shared_roles_name ON shared.roles(name);
      CREATE INDEX IF NOT EXISTS idx_shared_roles_is_active ON shared.roles(is_active);
    `);

    // Permissions table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS shared.permissions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        resource VARCHAR(100) NOT NULL, -- e.g., 'orders', 'trips', 'users'
        action VARCHAR(100) NOT NULL,   -- e.g., 'create', 'read', 'update', 'delete'
        scope VARCHAR(50) NOT NULL DEFAULT 'own' CHECK (scope IN ('own', 'team', 'organization', 'global')),
        description TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(resource, action, scope)
      );

      CREATE INDEX IF NOT EXISTS idx_shared_permissions_resource_action ON shared.permissions(resource, action);
      CREATE INDEX IF NOT EXISTS idx_shared_permissions_scope ON shared.permissions(scope);
    `);

    // User Roles junction table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS shared.user_roles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES shared.users(id) ON DELETE CASCADE,
        role_id UUID NOT NULL REFERENCES shared.roles(id) ON DELETE CASCADE,
        assigned_by UUID REFERENCES shared.users(id),
        assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        expires_at TIMESTAMPTZ,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(user_id, role_id)
      );

      CREATE INDEX IF NOT EXISTS idx_shared_user_roles_user_id ON shared.user_roles(user_id);
      CREATE INDEX IF NOT EXISTS idx_shared_user_roles_role_id ON shared.user_roles(role_id);
      CREATE INDEX IF NOT EXISTS idx_shared_user_roles_is_active ON shared.user_roles(is_active);
      CREATE INDEX IF NOT EXISTS idx_shared_user_roles_expires_at ON shared.user_roles(expires_at);
    `);

    // Role Permissions junction table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS shared.role_permissions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        role_id UUID NOT NULL REFERENCES shared.roles(id) ON DELETE CASCADE,
        permission_id UUID NOT NULL REFERENCES shared.permissions(id) ON DELETE CASCADE,
        granted_by UUID REFERENCES shared.users(id),
        granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(role_id, permission_id)
      );

      CREATE INDEX IF NOT EXISTS idx_shared_role_permissions_role_id ON shared.role_permissions(role_id);
      CREATE INDEX IF NOT EXISTS idx_shared_role_permissions_permission_id ON shared.role_permissions(permission_id);
      CREATE INDEX IF NOT EXISTS idx_shared_role_permissions_is_active ON shared.role_permissions(is_active);
    `);

    // Insert default roles
    this.addSql(`
      INSERT INTO shared.roles (name, name_ar, name_en, description, is_system_role) VALUES
      ('customer', 'عميل', 'Customer', 'Regular customer user', true),
      ('captain', 'كابتن', 'Captain', 'Delivery captain/driver', true),
      ('partner', 'شريك', 'Partner', 'Business partner/store owner', true),
      ('employee', 'موظف', 'Employee', 'Company employee', true),
      ('admin', 'مدير', 'Admin', 'System administrator', true)
      ON CONFLICT (name) DO NOTHING;
    `);

    // Insert default permissions
    this.addSql(`
      INSERT INTO shared.permissions (resource, action, scope, description) VALUES
      -- Orders permissions
      ('orders', 'create', 'own', 'Create own orders'),
      ('orders', 'read', 'own', 'Read own orders'),
      ('orders', 'update', 'own', 'Update own orders'),
      ('orders', 'delete', 'own', 'Delete own orders'),

      -- Trips permissions
      ('trips', 'create', 'global', 'Create trips'),
      ('trips', 'read', 'own', 'Read own trips'),
      ('trips', 'update', 'own', 'Update own trips'),

      -- User management permissions
      ('users', 'read', 'global', 'Read all users'),
      ('users', 'update', 'global', 'Update any user'),
      ('users', 'manage_roles', 'global', 'Assign roles to users'),

      -- Financial permissions
      ('wallet', 'read', 'own', 'Read own wallet'),
      ('wallet', 'transfer', 'own', 'Transfer from own wallet'),
      ('settlements', 'approve', 'organization', 'Approve settlements'),

      -- Admin permissions
      ('system', 'admin', 'global', 'Full system access')
      ON CONFLICT (resource, action, scope) DO NOTHING;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS shared.role_permissions CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS shared.user_roles CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS shared.permissions CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS shared.roles CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS shared.profiles CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS shared.users CASCADE;`);
  }
}
