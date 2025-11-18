import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PayrollItemEntity } from '../entities/payroll-item.entity';

export class PayrollItemRepository extends EntityRepository<PayrollItemEntity> {
  constructor(em: EntityManager) {
    super(em, PayrollItemEntity);
  }

  async findByPayrollRunId(payrollRunId: string): Promise<PayrollItemEntity[]> {
    return this.find({ payroll_run_id: payrollRunId });
  }

  async findByEmployeeId(employeeId: string): Promise<PayrollItemEntity[]> {
    return this.find({ employee_id: employeeId });
  }
}

