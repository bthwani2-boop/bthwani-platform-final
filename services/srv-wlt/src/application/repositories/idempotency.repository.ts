// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { IdempotencyRepository as InfrastructureIdempotencyRepository } from '../../infrastructure/repositories/idempotency.repository';

@Injectable()
export class IdempotencyRepository extends InfrastructureIdempotencyRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
