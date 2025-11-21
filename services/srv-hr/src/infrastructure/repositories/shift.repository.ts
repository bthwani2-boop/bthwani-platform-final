import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { ShiftEntity } from '../entities/shift.entity';

export class ShiftRepository extends EntityRepository<ShiftEntity> {
  constructor(em: EntityManager) {
    super(em, ShiftEntity);
  }
}

