// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { SndConfigRepository as InfrastructureConfigRepository } from '../../infrastructure/repositories/snd-config.repository';

@Injectable()
export class SndConfigRepository extends InfrastructureConfigRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
