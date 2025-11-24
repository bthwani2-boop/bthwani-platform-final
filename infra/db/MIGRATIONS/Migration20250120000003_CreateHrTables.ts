import { Migration } from '@mikro-orm/migrations';

export class Migration20250120000003_CreateHrTables extends Migration {
  async up(): Promise<void> {
    // Employees table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr.employees (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_number VARCHAR(50) UNIQUE NOT NULL,
        user_id UUID REFERENCES shared.users(id) ON DELETE SET NULL,

        -- Personal Information
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        first_name_ar VARCHAR(100),
        last_name_ar VARCHAR(100),

        -- Contact Information
        personal_email VARCHAR(255),
        work_email VARCHAR(255),
        phone VARCHAR(20),
        emergency_contact JSONB,

        -- Employment Details
        department VARCHAR(100),
        position VARCHAR(100) NOT NULL,
        employment_type VARCHAR(50) NOT NULL DEFAULT 'full_time' CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'intern')),
        employment_status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (employment_status IN ('active', 'inactive', 'terminated', 'on_leave')),

        -- Compensation
        base_salary BIGINT NOT NULL, -- Monthly salary in smallest currency unit
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        salary_frequency VARCHAR(20) NOT NULL DEFAULT 'monthly' CHECK (salary_frequency IN ('monthly', 'weekly', 'daily')),

        -- Employment Dates
        hire_date DATE NOT NULL,
        termination_date DATE,
        probation_end_date DATE,

        -- Work Details
        work_location VARCHAR(255),
        manager_id UUID REFERENCES hr.employees(id),
        reports_to UUID REFERENCES hr.employees(id),

        -- Additional Information
        skills TEXT[],
        certifications JSONB,
        performance_rating DECIMAL(3,2),

        -- System fields
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_by UUID REFERENCES shared.users(id),
        updated_by UUID REFERENCES shared.users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_hr_employees_employee_number ON hr.employees(employee_number);
      CREATE INDEX IF NOT EXISTS idx_hr_employees_user_id ON hr.employees(user_id);
      CREATE INDEX IF NOT EXISTS idx_hr_employees_department ON hr.employees(department);
      CREATE INDEX IF NOT EXISTS idx_hr_employees_position ON hr.employees(position);
      CREATE INDEX IF NOT EXISTS idx_hr_employees_employment_status ON hr.employees(employment_status);
      CREATE INDEX IF NOT EXISTS idx_hr_employees_manager_id ON hr.employees(manager_id);
      CREATE INDEX IF NOT EXISTS idx_hr_employees_hire_date ON hr.employees(hire_date);
    `);

    // Contracts table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr.contracts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        contract_number VARCHAR(50) UNIQUE NOT NULL,
        employee_id UUID NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,

        -- Contract Details
        contract_type VARCHAR(50) NOT NULL CHECK (contract_type IN ('employment', 'consultant', 'freelance', 'internship')),
        title VARCHAR(255) NOT NULL,
        description TEXT,

        -- Terms
        start_date DATE NOT NULL,
        end_date DATE,
        is_indefinite BOOLEAN NOT NULL DEFAULT false,

        -- Compensation
        salary_amount BIGINT NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        benefits JSONB, -- Health insurance, allowances, etc.

        -- Legal
        signed_date DATE,
        contract_document_url VARCHAR(500),
        renewal_terms JSONB,

        -- Status
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'expired', 'terminated', 'renewed')),

        -- Audit
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_by UUID REFERENCES shared.users(id),
        approved_by UUID REFERENCES shared.users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_hr_contracts_contract_number ON hr.contracts(contract_number);
      CREATE INDEX IF NOT EXISTS idx_hr_contracts_employee_id ON hr.contracts(employee_id);
      CREATE INDEX IF NOT EXISTS idx_hr_contracts_contract_type ON hr.contracts(contract_type);
      CREATE INDEX IF NOT EXISTS idx_hr_contracts_status ON hr.contracts(status);
      CREATE INDEX IF NOT EXISTS idx_hr_contracts_start_date ON hr.contracts(start_date);
      CREATE INDEX IF NOT EXISTS idx_hr_contracts_end_date ON hr.contracts(end_date);
    `);

    // Attendance table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr.attendance (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,

        -- Date and Time
        attendance_date DATE NOT NULL,
        check_in_time TIME,
        check_out_time TIME,
        break_start_time TIME,
        break_end_time TIME,

        -- Calculations
        total_hours DECIMAL(5,2) DEFAULT 0,
        regular_hours DECIMAL(5,2) DEFAULT 0,
        overtime_hours DECIMAL(5,2) DEFAULT 0,
        break_hours DECIMAL(5,2) DEFAULT 0,

        -- Status
        status VARCHAR(50) NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'half_day', 'holiday', 'sick_leave', 'vacation')),
        is_manual_entry BOOLEAN NOT NULL DEFAULT false,

        -- Location (for geo-fencing)
        check_in_location JSONB,
        check_out_location JSONB,

        -- Notes
        notes TEXT,

        -- Audit
        recorded_by UUID REFERENCES shared.users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(employee_id, attendance_date)
      );

      CREATE INDEX IF NOT EXISTS idx_hr_attendance_employee_id ON hr.attendance(employee_id);
      CREATE INDEX IF NOT EXISTS idx_hr_attendance_attendance_date ON hr.attendance(attendance_date);
      CREATE INDEX IF NOT EXISTS idx_hr_attendance_status ON hr.attendance(status);
      CREATE INDEX IF NOT EXISTS idx_hr_attendance_total_hours ON hr.attendance(total_hours);
    `);

    // Payroll Cycles table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr.payroll_cycles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        cycle_name VARCHAR(100) NOT NULL,
        cycle_period VARCHAR(20) NOT NULL CHECK (cycle_period IN ('weekly', 'biweekly', 'monthly', 'quarterly')),

        -- Period
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        pay_date DATE NOT NULL,

        -- Status
        status VARCHAR(50) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'processing', 'calculated', 'approved', 'paid', 'closed')),

        -- Summary
        total_employees INTEGER DEFAULT 0,
        total_gross_amount BIGINT DEFAULT 0,
        total_net_amount BIGINT DEFAULT 0,
        total_deductions BIGINT DEFAULT 0,

        -- Processing
        processed_by UUID REFERENCES shared.users(id),
        approved_by UUID REFERENCES shared.users(id),
        processed_at TIMESTAMPTZ,
        approved_at TIMESTAMPTZ,

        -- Audit
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(cycle_period, start_date, end_date)
      );

      CREATE INDEX IF NOT EXISTS idx_hr_payroll_cycles_status ON hr.payroll_cycles(status);
      CREATE INDEX IF NOT EXISTS idx_hr_payroll_cycles_start_date ON hr.payroll_cycles(start_date);
      CREATE INDEX IF NOT EXISTS idx_hr_payroll_cycles_end_date ON hr.payroll_cycles(end_date);
      CREATE INDEX IF NOT EXISTS idx_hr_payroll_cycles_pay_date ON hr.payroll_cycles(pay_date);
    `);

    // Leaves table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr.leaves (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,

        -- Leave details
        leave_type VARCHAR(50) NOT NULL CHECK (leave_type IN ('annual', 'sick', 'maternity', 'paternity', 'emergency', 'unpaid', 'study', 'hajj')),
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        total_days DECIMAL(5,2) NOT NULL,

        -- Status
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled', 'taken')),

        -- Reason and notes
        reason TEXT,
        notes TEXT,

        -- Approval workflow
        requested_by UUID NOT NULL REFERENCES shared.users(id),
        approved_by UUID REFERENCES shared.users(id),
        rejected_by UUID REFERENCES shared.users(id),

        approved_at TIMESTAMPTZ,
        rejected_at TIMESTAMPTZ,

        -- Audit
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_hr_leaves_employee_id ON hr.leaves(employee_id);
      CREATE INDEX IF NOT EXISTS idx_hr_leaves_leave_type ON hr.leaves(leave_type);
      CREATE INDEX IF NOT EXISTS idx_hr_leaves_status ON hr.leaves(status);
      CREATE INDEX IF NOT EXISTS idx_hr_leaves_start_date ON hr.leaves(start_date);
      CREATE INDEX IF NOT EXISTS idx_hr_leaves_end_date ON hr.leaves(end_date);
    `);

    // Incentives table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS hr.incentives (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,

        -- Incentive details
        incentive_type VARCHAR(50) NOT NULL CHECK (incentive_type IN ('bonus', 'commission', 'performance', 'referral', 'overtime', 'other')),
        title VARCHAR(255) NOT NULL,
        description TEXT,

        -- Amount
        amount BIGINT NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',

        -- Period
        effective_date DATE NOT NULL,
        payroll_cycle_id UUID REFERENCES hr.payroll_cycles(id),

        -- Status
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'cancelled')),

        -- Approval
        approved_by UUID REFERENCES shared.users(id),
        approved_at TIMESTAMPTZ,

        -- Metadata
        metadata JSONB,
        notes TEXT,

        -- Audit
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_by UUID REFERENCES shared.users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_hr_incentives_employee_id ON hr.incentives(employee_id);
      CREATE INDEX IF NOT EXISTS idx_hr_incentives_incentive_type ON hr.incentives(incentive_type);
      CREATE INDEX IF NOT EXISTS idx_hr_incentives_status ON hr.incentives(status);
      CREATE INDEX IF NOT EXISTS idx_hr_incentives_effective_date ON hr.incentives(effective_date);
      CREATE INDEX IF NOT EXISTS idx_hr_incentives_payroll_cycle_id ON hr.incentives(payroll_cycle_id);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS hr.incentives CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr.leaves CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr.payroll_cycles CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr.attendance CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr.contracts CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS hr.employees CASCADE;`);
  }
}
