import { Entity, PrimaryKey, Property, Index, Enum, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { EmployeeEntity } from './employee.entity';

export enum TimesheetStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity({ tableName: 'hr_timesheets' })
@Index({ properties: ['employee_id', 'period_start'] })
@Index({ properties: ['status'] })
export class TimesheetEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => EmployeeEntity)
  employee!: EmployeeEntity;

  @Property({ type: 'uuid' })
  employee_id!: string;

  @Property({ type: 'date' })
  period_start!: Date;

  @Property({ type: 'date' })
  period_end!: Date;

  @Property({ type: 'numeric', precision: 10, scale: 2 })
  total_hours!: number;

  @Enum(() => TimesheetStatus)
  status: TimesheetStatus = TimesheetStatus.DRAFT;

  @Property({ type: 'uuid', nullable: true })
  approved_by?: string;

  @Property({ type: 'timestamp', nullable: true })
  approved_at?: Date;

  @Property({ type: 'text', nullable: true })
  notes?: string;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

