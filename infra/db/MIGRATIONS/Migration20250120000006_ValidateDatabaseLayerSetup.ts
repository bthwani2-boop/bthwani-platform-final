import { Migration } from '@mikro-orm/migrations';

export class Migration20250120000006_ValidateDatabaseLayerSetup extends Migration {
  async up(): Promise<void> {
    // Validate schemas exist
    const requiredSchemas = [
      'shared', 'dsh', 'wlt', 'knz', 'amn', 'kwd', 'snd', 'mrf', 'esf', 'arb', 'fin', 'hr'
    ];

    // Create validation views to ensure all critical tables exist
    this.addSql(`
      -- Create a view to validate core database structure
      CREATE OR REPLACE VIEW infra.database_layer_status AS
      SELECT
        'schemas' as component_type,
        COUNT(*) as total_count,
        'All required schemas created' as status
      FROM information_schema.schemata
      WHERE schema_name = ANY(ARRAY[${requiredSchemas.map(s => `'${s}'`).join(', ')}]);

      -- Validate core shared tables
      CREATE OR REPLACE VIEW infra.shared_tables_status AS
      SELECT
        'shared.users' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'shared' AND table_name = 'users') THEN 'EXISTS' ELSE 'MISSING' END as status
      UNION ALL
      SELECT
        'shared.profiles' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'shared' AND table_name = 'profiles') THEN 'EXISTS' ELSE 'MISSING' END as status
      UNION ALL
      SELECT
        'shared.roles' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'shared' AND table_name = 'roles') THEN 'EXISTS' ELSE 'MISSING' END as status
      UNION ALL
      SELECT
        'shared.permissions' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'shared' AND table_name = 'permissions') THEN 'EXISTS' ELSE 'MISSING' END as status;

      -- Validate service tables
      CREATE OR REPLACE VIEW infra.service_tables_status AS
      SELECT
        'dsh.orders' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'dsh' AND table_name = 'orders') THEN 'EXISTS' ELSE 'MISSING' END as status
      UNION ALL
      SELECT
        'dsh.deliveries' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'dsh' AND table_name = 'deliveries') THEN 'EXISTS' ELSE 'MISSING' END as status
      UNION ALL
      SELECT
        'dsh.stores' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'dsh' AND table_name = 'stores') THEN 'EXISTS' ELSE 'MISSING' END as status
      UNION ALL
      SELECT
        'amn.trips' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'amn' AND table_name = 'trips') THEN 'EXISTS' ELSE 'MISSING' END as status
      UNION ALL
      SELECT
        'knz.listings' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'knz' AND table_name = 'listings') THEN 'EXISTS' ELSE 'MISSING' END as status
      UNION ALL
      SELECT
        'hr.employees' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'hr' AND table_name = 'employees') THEN 'EXISTS' ELSE 'MISSING' END as status
      UNION ALL
      SELECT
        'fin.ledger_accounts' as table_name,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'fin' AND table_name = 'ledger_accounts') THEN 'EXISTS' ELSE 'MISSING' END as status;

      -- Validate outbox tables
      CREATE OR REPLACE VIEW infra.outbox_tables_status AS
      SELECT
        schema_name || '.outbox_events' as table_name,
        CASE WHEN EXISTS (
          SELECT 1 FROM information_schema.tables
          WHERE table_schema = schema_name AND table_name = 'outbox_events'
        ) THEN 'EXISTS' ELSE 'MISSING' END as status
      FROM (VALUES ${requiredSchemas.map(s => `('${s}')`).join(', ')}) AS t(schema_name);

      -- Validate COA setup
      CREATE OR REPLACE VIEW infra.coa_status AS
      SELECT
        'coa_accounts' as component,
        COUNT(*) as account_count,
        CASE
          WHEN COUNT(*) >= 30 THEN 'COMPLETE'
          WHEN COUNT(*) >= 15 THEN 'PARTIAL'
          ELSE 'INCOMPLETE'
        END as status
      FROM fin.ledger_accounts;

      -- Create readiness view for service implementation
      CREATE OR REPLACE VIEW infra.service_readiness AS
      SELECT
        'DSH_Orders' as service_component,
        CASE
          WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'dsh' AND table_name = 'orders')
               AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'dsh' AND table_name = 'outbox_events')
               AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'shared' AND table_name = 'users')
          THEN 'READY' ELSE 'NOT_READY'
        END as readiness_status
      UNION ALL
      SELECT
        'WLT_Wallet' as service_component,
        CASE
          WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'wlt' AND table_name = 'wallet_accounts')
               AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'wlt' AND table_name = 'outbox_events')
               AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'fin' AND table_name = 'ledger_accounts')
          THEN 'READY' ELSE 'NOT_READY'
        END as readiness_status
      UNION ALL
      SELECT
        'AMN_Trips' as service_component,
        CASE
          WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'amn' AND table_name = 'trips')
               AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'amn' AND table_name = 'outbox_events')
          THEN 'READY' ELSE 'NOT_READY'
        END as readiness_status
      UNION ALL
      SELECT
        'KNZ_Marketplace' as service_component,
        CASE
          WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'knz' AND table_name = 'listings')
               AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'knz' AND table_name = 'outbox_events')
          THEN 'READY' ELSE 'NOT_READY'
        END as readiness_status
      UNION ALL
      SELECT
        'HRMS_Core' as service_component,
        CASE
          WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'hr' AND table_name = 'employees')
               AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'hr' AND table_name = 'outbox_events')
          THEN 'READY' ELSE 'NOT_READY'
        END as readiness_status;
    `);

    // Insert default sequence counters if needed for order numbers, etc.
    this.addSql(`
      -- Create sequences for business document numbering
      CREATE SEQUENCE IF NOT EXISTS shared.order_number_seq START 100000;
      CREATE SEQUENCE IF NOT EXISTS shared.employee_number_seq START 1000;
      CREATE SEQUENCE IF NOT EXISTS shared.contract_number_seq START 1000;
      CREATE SEQUENCE IF NOT EXISTS shared.payroll_cycle_seq START 1;

      -- Create function for generating order numbers
      CREATE OR REPLACE FUNCTION shared.generate_order_number()
      RETURNS VARCHAR(20)
      LANGUAGE plpgsql
      AS $$
      BEGIN
        RETURN 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(NEXTVAL('shared.order_number_seq')::TEXT, 6, '0');
      END;
      $$;

      -- Create function for generating employee numbers
      CREATE OR REPLACE FUNCTION shared.generate_employee_number()
      RETURNS VARCHAR(20)
      LANGUAGE plpgsql
      AS $$
      BEGIN
        RETURN 'EMP-' || LPAD(NEXTVAL('shared.employee_number_seq')::TEXT, 6, '0');
      END;
      $$;

      -- Create function for generating contract numbers
      CREATE OR REPLACE FUNCTION shared.generate_contract_number()
      RETURNS VARCHAR(20)
      LANGUAGE plpgsql
      AS $$
      BEGIN
        RETURN 'CTR-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(NEXTVAL('shared.contract_number_seq')::TEXT, 6, '0');
      END;
      $$;
    `);

    // Grant necessary permissions for application access
    this.addSql(`
      -- Note: Adjust role names based on your actual database roles
      -- These are examples - replace with your actual application roles

      -- Grant select on validation views
      GRANT SELECT ON infra.database_layer_status TO PUBLIC;
      GRANT SELECT ON infra.shared_tables_status TO PUBLIC;
      GRANT SELECT ON infra.service_tables_status TO PUBLIC;
      GRANT SELECT ON infra.outbox_tables_status TO PUBLIC;
      GRANT SELECT ON infra.coa_status TO PUBLIC;
      GRANT SELECT ON infra.service_readiness TO PUBLIC;

      -- Grant usage on sequences
      GRANT USAGE ON SEQUENCE shared.order_number_seq TO PUBLIC;
      GRANT USAGE ON SEQUENCE shared.employee_number_seq TO PUBLIC;
      GRANT USAGE ON SEQUENCE shared.contract_number_seq TO PUBLIC;
      GRANT USAGE ON SEQUENCE shared.payroll_cycle_seq TO PUBLIC;

      -- Grant execute on functions
      GRANT EXECUTE ON FUNCTION shared.generate_order_number() TO PUBLIC;
      GRANT EXECUTE ON FUNCTION shared.generate_employee_number() TO PUBLIC;
      GRANT EXECUTE ON FUNCTION shared.generate_contract_number() TO PUBLIC;
    `);
  }

  async down(): Promise<void> {
    // Remove validation views
    this.addSql(`
      DROP VIEW IF EXISTS infra.service_readiness;
      DROP VIEW IF EXISTS infra.coa_status;
      DROP VIEW IF EXISTS infra.outbox_tables_status;
      DROP VIEW IF EXISTS infra.service_tables_status;
      DROP VIEW IF EXISTS infra.shared_tables_status;
      DROP VIEW IF EXISTS infra.database_layer_status;
    `);

    // Remove sequences and functions
    this.addSql(`
      DROP FUNCTION IF EXISTS shared.generate_contract_number();
      DROP FUNCTION IF EXISTS shared.generate_employee_number();
      DROP FUNCTION IF EXISTS shared.generate_order_number();

      DROP SEQUENCE IF EXISTS shared.payroll_cycle_seq;
      DROP SEQUENCE IF EXISTS shared.contract_number_seq;
      DROP SEQUENCE IF EXISTS shared.employee_number_seq;
      DROP SEQUENCE IF EXISTS shared.order_number_seq;
    `);
  }
}
