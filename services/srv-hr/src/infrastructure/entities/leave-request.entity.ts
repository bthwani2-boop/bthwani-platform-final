import { Entity, PrimaryKey, Property, Index, Enum, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { LeaveType, LeaveRequestStatus } from '../../domain';
import { EmployeeEntity } from './employee.entity';

@Entity({ tableName: 'hr_leave_requests' })
@Index({ properties: ['employee_id', 'start_date'] })
@Index({ properties: ['status'] })
export class LeaveRequestEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => EmployeeEntity)
  employee!: EmployeeEntity;

  @Property({ type: 'uuid' })
  employee_id!: string;

  @Enum(() => LeaveType)
  type!: LeaveType;

  @Property({ type: 'date' })
  start_date!: Date;

  @Property({ type: 'date' })
  end_date!: Date;

  @Enum(() => LeaveRequestStatus)
  status: LeaveRequestStatus = LeaveRequestStatus.PENDING;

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

