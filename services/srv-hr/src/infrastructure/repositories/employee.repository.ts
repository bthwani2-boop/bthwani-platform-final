import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { EmployeeEntity } from '../entities/employee.entity';
import { EmployeeStatus } from '../../domain';

export class EmployeeRepository extends EntityRepository<EmployeeEntity> {
  constructor(em: EntityManager) {
    super(em, EmployeeEntity);
  }

  async findByEmpCode(empCode: string): Promise<EmployeeEntity | null> {
    return this.findOne({ emp_code: empCode });
  }

  async findByStatus(status: EmployeeStatus): Promise<EmployeeEntity[]> {
    return this.find({ status });
  }

  async findByDepartment(department: string): Promise<EmployeeEntity[]> {
    return this.find({ department, status: EmployeeStatus.ACTIVE });
  }

  async findActive(): Promise<EmployeeEntity[]> {
    return this.find({ status: EmployeeStatus.ACTIVE });
  }
}

