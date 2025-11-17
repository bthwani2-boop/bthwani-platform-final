import { Migration } from '@mikro-orm/migrations';

export class Migration20250115000003_AddDistrictIndexesToEsf extends Migration {
  async up(): Promise<void> {
    // Add index for district-based matching in requests
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_esf_requests_district 
      ON esf_requests(district, city, status);
    `);

    // Add index for district-based matching in donor profiles
    this.addSql(`
      CREATE INDEX IF NOT EXISTS idx_esf_donor_profiles_district 
      ON esf_donor_profiles(district, city, is_available, abo_type, rh_factor);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`
      DROP INDEX IF EXISTS idx_esf_requests_district;
    `);

    this.addSql(`
      DROP INDEX IF EXISTS idx_esf_donor_profiles_district;
    `);
  }
}

