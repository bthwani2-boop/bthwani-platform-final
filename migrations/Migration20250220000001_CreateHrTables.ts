import { Migration } from '@mikro-orm/migrations';

export class Migration20250220000001_CreateHrTables extends Migration {
  async up(): Promise<void> {
    // Employees
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr_employees (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        emp_code VARCHAR(50) UNIQUE NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        full_name_ar VARCHAR(255),
        role VARCHAR(100) NOT NULL,
        department VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'terminated', 'suspended')),
        party_id UUID,
        contact_info JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_hr_employees_emp_code ON hr_employees(emp_code);
      CREATE INDEX IF NOT EXISTS idx_hr_employees_status ON hr_employees(status);
      CREATE INDEX IF NOT EXISTS idx_hr_employees_department ON hr_employees(department);
    `);

    // Employment Contracts
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr_employment_contracts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
        start_date DATE NOT NULL,
        end_date DATE,
        employment_type VARCHAR(50) NOT NULL CHECK (employment_type IN ('full_time', 'part_time', 'contractor')),
        base_salary BIGINT NOT NULL,
        allowances JSONB,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        payroll_cycle VARCHAR(50) NOT NULL DEFAULT 'monthly',
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_hr_employment_contracts_employee_id ON hr_employment_contracts(employee_id, start_date);
      CREATE INDEX IF NOT EXISTS idx_hr_employment_contracts_status ON hr_employment_contracts(is_active);
    `);

    // Attendance Records
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr_attendance_records (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
        date DATE NOT NULL,
        check_in TIME,
        check_out TIME,
        status VARCHAR(50) NOT NULL DEFAULT 'absent' CHECK (status IN ('present', 'absent', 'late', 'on_leave')),
        source VARCHAR(50) NOT NULL DEFAULT 'manual' CHECK (source IN ('biometric', 'manual', 'import')),
        work_hours INTEGER,
        late_minutes INTEGER,
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(employee_id, date)
      );

      CREATE INDEX IF NOT EXISTS idx_hr_attendance_records_employee_date ON hr_attendance_records(employee_id, date);
      CREATE INDEX IF NOT EXISTS idx_hr_attendance_records_date_status ON hr_attendance_records(date, status);
    `);

    // Leave Requests
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr_leave_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL CHECK (type IN ('annual', 'sick', 'unpaid', 'emergency')),
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
        approved_by UUID,
        approved_at TIMESTAMP,
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_hr_leave_requests_employee_start ON hr_leave_requests(employee_id, start_date);
      CREATE INDEX IF NOT EXISTS idx_hr_leave_requests_status ON hr_leave_requests(status);
    `);

    // Performance Reviews
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr_performance_reviews (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
        period_start DATE NOT NULL,
        period_end DATE NOT NULL,
        score DECIMAL(5,2) NOT NULL,
        notes TEXT,
        reviewed_by UUID NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_hr_performance_reviews_employee_period ON hr_performance_reviews(employee_id, period_start);
    `);

    // Payroll Runs
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr_payroll_runs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        cycle VARCHAR(50) UNIQUE NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'calculated', 'approved', 'locked', 'exported')),
        total_gross BIGINT NOT NULL DEFAULT 0,
        total_net BIGINT NOT NULL DEFAULT 0,
        total_deductions BIGINT NOT NULL DEFAULT 0,
        run_by UUID,
        approved_by UUID,
        locked_by UUID,
        locked_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_hr_payroll_runs_cycle ON hr_payroll_runs(cycle);
      CREATE INDEX IF NOT EXISTS idx_hr_payroll_runs_status ON hr_payroll_runs(status);
    `);

    // Payroll Items
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr_payroll_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        payroll_run_id UUID NOT NULL REFERENCES hr_payroll_runs(id) ON DELETE CASCADE,
        employee_id UUID NOT NULL REFERENCES hr_employees(id),
        gross_salary BIGINT NOT NULL,
        allowances_total BIGINT NOT NULL DEFAULT 0,
        overtime_amount BIGINT NOT NULL DEFAULT 0,
        deductions_total BIGINT NOT NULL DEFAULT 0,
        net_pay BIGINT NOT NULL,
        wallet_account_id UUID,
        bank_transfer_details JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(payroll_run_id, employee_id)
      );

      CREATE INDEX IF NOT EXISTS idx_hr_payroll_items_payroll_run_employee ON hr_payroll_items(payroll_run_id, employee_id);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS hr_payroll_items CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr_payroll_runs CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr_performance_reviews CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr_leave_requests CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr_attendance_records CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr_employment_contracts CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr_employees CASCADE;`);
  }
}

