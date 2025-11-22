import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { HolidayEntity } from '../entities/holiday.entity';

export class HolidayRepository extends EntityRepository<HolidayEntity> {
  constructor(em: EntityManager) {
    super(em, HolidayEntity);
  }
}

