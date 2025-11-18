import { Entity, PrimaryKey, Property, Index, Enum, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { AttendanceStatus, AttendanceSource } from '../../domain';
import { EmployeeEntity } from './employee.entity';

@Entity({ tableName: 'hr_attendance_records' })
@Index({ properties: ['employee_id', 'date'], unique: true })
@Index({ properties: ['date', 'status'] })
export class AttendanceRecordEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => EmployeeEntity)
  employee!: EmployeeEntity;

  @Property({ type: 'uuid' })
  employee_id!: string;

  @Property({ type: 'date' })
  date!: Date;

  @Property({ type: 'time', nullable: true })
  check_in?: string;

  @Property({ type: 'time', nullable: true })
  check_out?: string;

  @Enum(() => AttendanceStatus)
  status: AttendanceStatus = AttendanceStatus.ABSENT;

  @Enum(() => AttendanceSource)
  source: AttendanceSource = AttendanceSource.MANUAL;

  @Property({ type: 'integer', nullable: true })
  work_hours?: number;

  @Property({ type: 'integer', nullable: true })
  late_minutes?: number;

  @Property({ type: 'text', nullable: true })
  notes?: string;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

