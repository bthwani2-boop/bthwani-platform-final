import { Entity, PrimaryKey, Property, Index, Enum, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { EmploymentType } from '../../domain';
import { EmployeeEntity } from './employee.entity';

@Entity({ tableName: 'hr_employment_contracts' })
@Index({ properties: ['employee_id', 'start_date'] })
@Index({ properties: ['status'] })
export class EmploymentContractEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => EmployeeEntity)
  employee!: EmployeeEntity;

  @Property({ type: 'uuid' })
  employee_id!: string;

  @Property({ type: 'date' })
  start_date!: Date;

  @Property({ type: 'date', nullable: true })
  end_date?: Date;

  @Enum(() => EmploymentType)
  employment_type!: EmploymentType;

  @Property({ type: 'bigint' })
  base_salary!: number;

  @Property({ type: 'jsonb', nullable: true })
  allowances?: {
    transport?: number;
    phone?: number;
    housing?: number;
    [key: string]: number | undefined;
  };

  @Property({ type: 'varchar', length: 3, default: 'YER' })
  currency: string = 'YER';

  @Property({ type: 'varchar', length: 50, default: 'monthly' })
  payroll_cycle: string = 'monthly';

  @Property({ type: 'boolean', default: true })
  is_active: boolean = true;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

