// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { JournalEntryRepository as InfrastructureJournalEntryRepository } from '../../infrastructure/repositories/journal-entry.repository';

@Injectable()
export class JournalEntryRepository extends InfrastructureJournalEntryRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
