import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { EmploymentContractEntity } from '../entities/employment-contract.entity';

export class EmploymentContractRepository extends EntityRepository<EmploymentContractEntity> {
  constructor(em: EntityManager) {
    super(em, EmploymentContractEntity);
  }

  async findByEmployeeId(employeeId: string): Promise<EmploymentContractEntity | null> {
    return this.findOne({ employee_id: employeeId, is_active: true });
  }

  async findActiveContracts(): Promise<EmploymentContractEntity[]> {
    return this.find({ is_active: true });
  }
}

