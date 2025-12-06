import { Migration } from '@mikro-orm/migrations';

export class Migration20241115000001_CreateKnzCategoriesTable extends Migration {

  async up(): Promise<void> {

    // TODO[KNZ][TBD]:

    // Implement categories table schema when KNZ DB design is finalized.

    // Example (placeholder only, DO NOT USE in production without review):

    //

    // this.addSql(`

    //   CREATE TABLE IF NOT EXISTS knz_categories (

    //     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    //     slug VARCHAR(100) NOT NULL UNIQUE,

    //     name_ar VARCHAR(255) NOT NULL,

    //     name_en VARCHAR(255),

    //     parent_id UUID NULL,

    //     level SMALLINT NOT NULL DEFAULT 1,

    //     is_active BOOLEAN NOT NULL DEFAULT TRUE,

    //     sort_order INT NOT NULL DEFAULT 0,

    //     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    //     updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()

    //   );

    //   CREATE INDEX IF NOT EXISTS idx_knz_categories_parent_id ON knz_categories(parent_id);

    // `);

  }

  async down(): Promise<void> {

    // TODO[KNZ][TBD]: rollback when up() is implemented.

    // this.addSql(`DROP TABLE IF EXISTS knz_categories CASCADE;`);

  }

}
