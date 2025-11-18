import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { BankTransferEntity } from '../entities/bank-transfer.entity';
import { BankTransferStatus } from '../../domain';

export class BankTransferRepository extends EntityRepository<BankTransferEntity> {
  constructor(em: EntityManager) {
    super(em, BankTransferEntity);
  }

  async findBySettlementBatchId(
    settlementBatchId: string,
  ): Promise<BankTransferEntity[]> {
    return this.find({ settlement_batch_id: settlementBatchId });
  }

  async findByStatus(status: BankTransferStatus): Promise<BankTransferEntity[]> {
    return this.find({ status });
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<BankTransferEntity[]> {
    return this.find({
      created_at: { $gte: startDate, $lte: endDate },
    });
  }
}

