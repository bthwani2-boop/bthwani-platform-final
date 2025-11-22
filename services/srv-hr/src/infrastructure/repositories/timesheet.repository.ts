import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { TimesheetEntity } from '../entities/timesheet.entity';

export class TimesheetRepository extends EntityRepository<TimesheetEntity> {
  constructor(em: EntityManager) {
    super(em, TimesheetEntity);
  }
}

