import { Migration } from '@mikro-orm/migrations';

export class Migration20250221000001_CreateHrTables extends Migration {
  async up(): Promise<void> {
    // Employees table
    this.addSql(`
      CREATE TABLE hr.employees (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES shared.users(id) ON DELETE CASCADE,
        employee_number VARCHAR(50) UNIQUE NOT NULL,
        department VARCHAR(100) NOT NULL,
        position VARCHAR(100) NOT NULL,
        employment_type VARCHAR(50) NOT NULL DEFAULT 'full_time' CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'intern')),

        -- Employment details
        hire_date DATE NOT NULL,
        termination_date DATE,
        status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated', 'on_leave')),

        -- Compensation
        base_salary BIGINT NOT NULL, -- Monthly salary in fils
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        salary_grade VARCHAR(50),
        benefits JSONB DEFAULT '{}', -- Health insurance, transportation, etc.

        -- Contact information
        work_email VARCHAR(255),
        work_phone VARCHAR(20),
        emergency_contact JSONB,

        -- System fields
        manager_id UUID REFERENCES hr.employees(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_by UUID REFERENCES shared.users(id),
        updated_by UUID REFERENCES shared.users(id),

        UNIQUE(user_id)
      );

      CREATE INDEX idx_hr_employees_user_id ON hr.employees(user_id);
      CREATE INDEX idx_hr_employees_employee_number ON hr.employees(employee_number);
      CREATE INDEX idx_hr_employees_department ON hr.employees(department);
      CREATE INDEX idx_hr_employees_status ON hr.employees(status);
      CREATE INDEX idx_hr_employees_manager_id ON hr.employees(manager_id);
    `);

    // Contracts table
    this.addSql(`
      CREATE TABLE hr.contracts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,
        contract_type VARCHAR(50) NOT NULL CHECK (contract_type IN ('employment', 'consultant', 'internship', 'probation')),
        contract_number VARCHAR(100) UNIQUE NOT NULL,

        -- Contract period
        start_date DATE NOT NULL,
        end_date DATE,
        probation_end_date DATE,

        -- Terms and conditions
        terms JSONB NOT NULL, -- Salary, benefits, working hours, etc.
        special_conditions TEXT,

        -- Status and approval
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'active', 'terminated', 'expired')),
        approved_by UUID REFERENCES shared.users(id),
        approved_at TIMESTAMPTZ,

        -- Documents
        contract_document_url VARCHAR(500),
        signed_at TIMESTAMPTZ,

        -- System fields
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_by UUID REFERENCES shared.users(id),
        updated_by UUID REFERENCES shared.users(id)
      );

      CREATE INDEX idx_hr_contracts_employee_id ON hr.contracts(employee_id);
      CREATE INDEX idx_hr_contracts_status ON hr.contracts(status);
      CREATE INDEX idx_hr_contracts_start_date ON hr.contracts(start_date);
      CREATE INDEX idx_hr_contracts_end_date ON hr.contracts(end_date);
    `);

    // Attendance table
    this.addSql(`
      CREATE TABLE hr.attendance (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,
        attendance_date DATE NOT NULL,
        check_in_time TIMESTAMPTZ,
        check_out_time TIMESTAMPTZ,

        -- Work hours calculation
        planned_hours DECIMAL(4,2) DEFAULT 8.00,
        actual_hours DECIMAL(4,2) DEFAULT 0.00,
        overtime_hours DECIMAL(4,2) DEFAULT 0.00,

        -- Status and notes
        status VARCHAR(50) NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'half_day', 'on_leave', 'holiday')),
        absence_reason VARCHAR(255),
        notes TEXT,

        -- Location tracking (optional)
        check_in_location JSONB,
        check_out_location JSONB,

        -- System fields
        recorded_by UUID REFERENCES shared.users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        UNIQUE(employee_id, attendance_date)
      );

      CREATE INDEX idx_hr_attendance_employee_date ON hr.attendance(employee_id, attendance_date);
      CREATE INDEX idx_hr_attendance_date_status ON hr.attendance(attendance_date, status);
      CREATE INDEX idx_hr_attendance_status ON hr.attendance(status);
    `);

    // Payroll Cycles table
    this.addSql(`
      CREATE TABLE hr.payroll_cycles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        cycle_name VARCHAR(100) NOT NULL,
        period_start DATE NOT NULL,
        period_end DATE NOT NULL,
        payment_date DATE NOT NULL,

        -- Cycle status
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'processing', 'completed', 'paid', 'cancelled')),
        total_employees INTEGER DEFAULT 0,
        total_gross_pay BIGINT DEFAULT 0, -- In fils
        total_deductions BIGINT DEFAULT 0,
        total_net_pay BIGINT DEFAULT 0,

        -- Processing
        processed_by UUID REFERENCES shared.users(id),
        processed_at TIMESTAMPTZ,
        approved_by UUID REFERENCES shared.users(id),
        approved_at TIMESTAMPTZ,

        -- Additional info
        notes TEXT,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',

        -- System fields
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_by UUID REFERENCES shared.users(id),

        UNIQUE(period_start, period_end)
      );

      CREATE INDEX idx_hr_payroll_cycles_status ON hr.payroll_cycles(status);
      CREATE INDEX idx_hr_payroll_cycles_period ON hr.payroll_cycles(period_start, period_end);
      CREATE INDEX idx_hr_payroll_cycles_payment_date ON hr.payroll_cycles(payment_date);
    `);

    // Leave requests table
    this.addSql(`
      CREATE TABLE hr.leaves (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,
        leave_type VARCHAR(50) NOT NULL CHECK (leave_type IN ('annual', 'sick', 'maternity', 'paternity', 'emergency', 'unpaid')),

        -- Leave period
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        duration_days INTEGER NOT NULL,

        -- Request details
        reason TEXT NOT NULL,
        contact_during_leave JSONB, -- Phone, address during leave

        -- Status and approval
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
        requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        approved_by UUID REFERENCES shared.users(id),
        approved_at TIMESTAMPTZ,
        rejected_reason TEXT,

        -- System fields
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX idx_hr_leaves_employee_id ON hr.leaves(employee_id);
      CREATE INDEX idx_hr_leaves_status ON hr.leaves(status);
      CREATE INDEX idx_hr_leaves_start_date ON hr.leaves(start_date);
      CREATE INDEX idx_hr_leaves_end_date ON hr.leaves(end_date);
      CREATE INDEX idx_hr_leaves_leave_type ON hr.leaves(leave_type);
    `);

    // Incentives and bonuses table
    this.addSql(`
      CREATE TABLE hr.incentives (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,
        incentive_type VARCHAR(50) NOT NULL CHECK (incentive_type IN ('performance_bonus', 'attendance_bonus', 'sales_commission', 'referral_bonus', 'special_recognition')),

        -- Incentive details
        amount BIGINT NOT NULL, -- In fils
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',
        description TEXT NOT NULL,

        -- Period and payment
        period_start DATE,
        period_end DATE,
        payment_date DATE,
        paid_at TIMESTAMPTZ,

        -- Status
        status VARCHAR(50) NOT NULL DEFAULT 'earned' CHECK (status IN ('earned', 'approved', 'paid', 'cancelled')),

        -- Approval
        approved_by UUID REFERENCES shared.users(id),
        approved_at TIMESTAMPTZ,

        -- System fields
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_by UUID REFERENCES shared.users(id)
      );

      CREATE INDEX idx_hr_incentives_employee_id ON hr.incentives(employee_id);
      CREATE INDEX idx_hr_incentives_type ON hr.incentives(incentive_type);
      CREATE INDEX idx_hr_incentives_status ON hr.incentives(status);
      CREATE INDEX idx_hr_incentives_payment_date ON hr.incentives(payment_date);
      CREATE INDEX idx_hr_incentives_period ON hr.incentives(period_start, period_end);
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
