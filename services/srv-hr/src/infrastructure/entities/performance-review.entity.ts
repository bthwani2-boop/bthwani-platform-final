import { Entity, PrimaryKey, Property, Index, Enum, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { EmployeeEntity } from './employee.entity';

@Entity({ tableName: 'hr_performance_reviews' })
@Index({ properties: ['employee_id', 'period_start'] })
export class PerformanceReviewEntity {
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

  @Property({ type: 'decimal', precision: 5, scale: 2 })
  score!: number;

  @Property({ type: 'text', nullable: true })
  notes?: string;

  @Property({ type: 'uuid' })
  reviewed_by!: string;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

