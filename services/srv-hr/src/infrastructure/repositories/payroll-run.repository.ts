import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PayrollRunEntity } from '../entities/payroll-run.entity';
import { PayrollRunStatus } from '../../domain';

export class PayrollRunRepository extends EntityRepository<PayrollRunEntity> {
  constructor(em: EntityManager) {
    super(em, PayrollRunEntity);
  }

  async findByCycle(cycle: string): Promise<PayrollRunEntity | null> {
    return this.findOne({ cycle });
  }

  async findByStatus(status: PayrollRunStatus): Promise<PayrollRunEntity[]> {
    return this.find({ status });
  }
}

