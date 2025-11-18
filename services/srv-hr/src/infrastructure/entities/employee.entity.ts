import { Entity, PrimaryKey, Property, Index, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { EmployeeStatus } from '../../domain';

@Entity({ tableName: 'hr_employees' })
@Index({ properties: ['emp_code'], unique: true })
@Index({ properties: ['status'] })
@Index({ properties: ['department'] })
export class EmployeeEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 50, unique: true })
  emp_code!: string;

  @Property({ type: 'varchar', length: 255 })
  full_name!: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  full_name_ar?: string;

  @Property({ type: 'varchar', length: 100 })
  role!: string;

  @Property({ type: 'varchar', length: 100, nullable: true })
  department?: string;

  @Enum(() => EmployeeStatus)
  status: EmployeeStatus = EmployeeStatus.ACTIVE;

  @Property({ type: 'uuid', nullable: true })
  party_id?: string;

  @Property({ type: 'jsonb', nullable: true })
  contact_info?: {
    email?: string;
    phone?: string;
    address?: string;
  };

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

