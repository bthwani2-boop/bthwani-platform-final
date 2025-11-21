import { Entity, PrimaryKey, Property, Index, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ShiftEntity } from './shift.entity';
import { EmployeeEntity } from './employee.entity';

@Entity({ tableName: 'hr_shift_assignments' })
@Index({ properties: ['employee_id', 'date'], unique: true })
export class ShiftAssignmentEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => ShiftEntity)
  shift!: ShiftEntity;

  @Property({ type: 'uuid' })
  shift_id!: string;

  @ManyToOne(() => EmployeeEntity)
  employee!: EmployeeEntity;

  @Property({ type: 'uuid' })
  employee_id!: string;

  @Property({ type: 'date' })
  date!: Date;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();
}

