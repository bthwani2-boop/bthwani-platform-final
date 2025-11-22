import { Entity, PrimaryKey, Property, Index, Enum, OneToMany } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { PayrollRunStatus } from '../../domain';
import { PayrollItemEntity } from './payroll-item.entity';

@Entity({ tableName: 'hr_payroll_runs' })
@Index({ properties: ['cycle'], unique: true })
@Index({ properties: ['status'] })
export class PayrollRunEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 50, unique: true })
  cycle!: string;

  @Enum(() => PayrollRunStatus)
  status: PayrollRunStatus = PayrollRunStatus.DRAFT;

  @Property({ type: 'bigint', default: 0 })
  total_gross: number = 0;

  @Property({ type: 'bigint', default: 0 })
  total_net: number = 0;

  @Property({ type: 'bigint', default: 0 })
  total_deductions: number = 0;

  @Property({ type: 'uuid', nullable: true })
  run_by?: string;

  @Property({ type: 'uuid', nullable: true })
  approved_by?: string;

  @Property({ type: 'uuid', nullable: true })
  locked_by?: string;

  @Property({ type: 'timestamp', nullable: true })
  locked_at?: Date;

  @OneToMany(() => PayrollItemEntity, (item) => item.payroll_run)
  items = new Array<PayrollItemEntity>();

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}
