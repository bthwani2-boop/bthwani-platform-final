import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { EmploymentContractEntity } from '../entities/employment-contract.entity';

export class ContractRepository extends EntityRepository<EmploymentContractEntity> {
  constructor(em: EntityManager) {
    super(em, EmploymentContractEntity);
  }
}

