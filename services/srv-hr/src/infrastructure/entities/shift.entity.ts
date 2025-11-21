import { Entity, PrimaryKey, Property, Index, OneToMany } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ShiftAssignmentEntity } from './shift-assignment.entity';

@Entity({ tableName: 'hr_shifts' })
@Index({ properties: ['is_active'] })
export class ShiftEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  name!: string;

  @Property({ type: 'time' })
  start_time!: string;

  @Property({ type: 'time' })
  end_time!: string;

  @Property({ type: 'boolean', default: true })
  is_active: boolean = true;

  @OneToMany(() => ShiftAssignmentEntity, (assignment) => assignment.shift)
  assignments = new Array<ShiftAssignmentEntity>();

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();
}

