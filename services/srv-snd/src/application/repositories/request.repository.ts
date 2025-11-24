// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { SndRequestRepository as InfrastructureRequestRepository } from '../../infrastructure/repositories/request.repository';

@Injectable()
export class SndRequestRepository extends InfrastructureRequestRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
