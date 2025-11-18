import { Entity, PrimaryKey, Property, Index, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { PayrollRunEntity } from './payroll-run.entity';
import { EmployeeEntity } from './employee.entity';

@Entity({ tableName: 'hr_payroll_items' })
@Index({ properties: ['payroll_run_id', 'employee_id'], unique: true })
export class PayrollItemEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => PayrollRunEntity)
  payroll_run!: PayrollRunEntity;

  @Property({ type: 'uuid' })
  payroll_run_id!: string;

  @ManyToOne(() => EmployeeEntity)
  employee!: EmployeeEntity;

  @Property({ type: 'uuid' })
  employee_id!: string;

  @Property({ type: 'bigint' })
  gross_salary!: number;

  @Property({ type: 'bigint', default: 0 })
  allowances_total: number = 0;

  @Property({ type: 'bigint', default: 0 })
  overtime_amount: number = 0;

  @Property({ type: 'bigint', default: 0 })
  deductions_total: number = 0;

  @Property({ type: 'bigint' })
  net_pay!: number;

  @Property({ type: 'uuid', nullable: true })
  wallet_account_id?: string;

  @Property({ type: 'jsonb', nullable: true })
  bank_transfer_details?: {
    bank_name?: string;
    account_number?: string;
    iban?: string;
  };

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

