import { Entity, PrimaryKey, Property, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

@Entity({ tableName: 'hr_holidays' })
@Index({ properties: ['date'] })
export class HolidayEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255 })
  name!: string;

  @Property({ type: 'date' })
  date!: Date;

  @Property({ type: 'boolean', default: false })
  is_recurring: boolean = false;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();
}

