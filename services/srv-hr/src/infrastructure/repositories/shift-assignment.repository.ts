import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { ShiftAssignmentEntity } from '../entities/shift-assignment.entity';

export class ShiftAssignmentRepository extends EntityRepository<ShiftAssignmentEntity> {
  constructor(em: EntityManager) {
    super(em, ShiftAssignmentEntity);
  }
}

