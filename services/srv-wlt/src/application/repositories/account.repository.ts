// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { AccountRepository as InfrastructureAccountRepository } from '../../infrastructure/repositories/account.repository';

@Injectable()
export class AccountRepository extends InfrastructureAccountRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
