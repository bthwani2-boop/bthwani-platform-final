// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { RuntimeConfigRepository as InfrastructureRuntimeConfigRepository } from '../../infrastructure/repositories/runtime-config.repository';

@Injectable()
export class RuntimeConfigRepository extends InfrastructureRuntimeConfigRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
