import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { BenefitEntity } from '../entities/benefit.entity';

export class BenefitRepository extends EntityRepository<BenefitEntity> {
  constructor(em: EntityManager) {
    super(em, BenefitEntity);
  }
}

