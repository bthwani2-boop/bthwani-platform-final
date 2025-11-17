import { Migration } from '@mikro-orm/migrations';

export class Migration20250215000002_CreateSndProvidersTable extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE IF NOT EXISTS snd_providers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(50),
        category_ids JSONB,
        is_active BOOLEAN DEFAULT TRUE,
        is_verified BOOLEAN DEFAULT FALSE,
        contact_info JSONB,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_snd_providers_user_id ON snd_providers(user_id);
      CREATE INDEX IF NOT EXISTS idx_snd_providers_active ON snd_providers(is_active, created_at);
      CREATE INDEX IF NOT EXISTS idx_snd_providers_verified ON snd_providers(is_verified, is_active);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`
      DROP INDEX IF EXISTS idx_snd_providers_verified;
      DROP INDEX IF EXISTS idx_snd_providers_active;
      DROP INDEX IF EXISTS idx_snd_providers_user_id;
      DROP TABLE IF EXISTS snd_providers;
    `);
  }
}

