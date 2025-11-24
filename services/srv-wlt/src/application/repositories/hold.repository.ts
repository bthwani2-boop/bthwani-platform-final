// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { HoldRepository as InfrastructureHoldRepository } from '../../infrastructure/repositories/hold.repository';

@Injectable()
export class HoldRepository extends InfrastructureHoldRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
