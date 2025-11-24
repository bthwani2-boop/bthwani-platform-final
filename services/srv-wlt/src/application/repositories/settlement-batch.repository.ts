// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { SettlementBatchRepository as InfrastructureSettlementBatchRepository } from '../../infrastructure/repositories/settlement-batch.repository';

@Injectable()
export class SettlementBatchRepository extends InfrastructureSettlementBatchRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
