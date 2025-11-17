import { Migration } from '@mikro-orm/migrations';

export class Migration20250115000002_AddIndexesToEsfEntities extends Migration {
  async up(): Promise<void> {
    // Add index for expired requests query (status, created_at)
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_esf_requests_status_created_at 
      ON esf_requests(status, created_at);
    `);

    // Add index for expired matches query (status, created_at)
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_esf_matches_status_created_at 
      ON esf_matches(status, created_at);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`
      DROP INDEX IF EXISTS idx_esf_requests_status_created_at;
    `);

    this.addSql(`
      DROP INDEX IF EXISTS idx_esf_matches_status_created_at;
    `);
  }
}

