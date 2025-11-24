import { Migration } from '@mikro-orm/migrations';

export class Migration20250120000000_CreateDatabaseSchemas extends Migration {
  async up(): Promise<void> {
    // Create all required schemas
    const schemas = [
      'shared', // General tables (Users, Roles, Permissions)
      'dsh',    // Delivery & Shopping
      'wlt',    // Wallet
      'knz',    // Marketplace
      'amn',    // Security/Safe Delivery
      'kwd',    // Jobs
      'snd',    // Send/Transfer
      'mrf',    // More Features
      'esf',    // Additional Services
      'arb',    // Arbitration
      'fin',    // Finance (already exists but ensuring)
      'hr'      // Human Resources Management System
    ];

    // Create schemas if they don't exist
    for (const schema of schemas) {
      this.addSql(`CREATE SCHEMA IF NOT EXISTS ${schema};`);
    }

    // Grant usage permissions (adjust as needed for your setup)
    this.addSql(`
      -- Grant usage on schemas to application roles
      -- Note: Adjust role names based on your actual database roles
      GRANT USAGE ON SCHEMA shared TO PUBLIC;
      GRANT USAGE ON SCHEMA dsh TO PUBLIC;
      GRANT USAGE ON SCHEMA wlt TO PUBLIC;
      GRANT USAGE ON SCHEMA knz TO PUBLIC;
      GRANT USAGE ON SCHEMA amn TO PUBLIC;
      GRANT USAGE ON SCHEMA kwd TO PUBLIC;
      GRANT USAGE ON SCHEMA snd TO PUBLIC;
      GRANT USAGE ON SCHEMA mrf TO PUBLIC;
      GRANT USAGE ON SCHEMA esf TO PUBLIC;
      GRANT USAGE ON SCHEMA arb TO PUBLIC;
      GRANT USAGE ON SCHEMA fin TO PUBLIC;
      GRANT USAGE ON SCHEMA hr TO PUBLIC;
    `);
  }

  async down(): Promise<void> {
    // Note: We don't drop schemas in down migration to avoid data loss
    // Schema dropping should be handled manually if needed
    this.addSql(`
      -- Schemas are not dropped in down migration to prevent data loss
      -- Manual cleanup required if needed
    `);
  }
}
