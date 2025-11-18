import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { JournalEntryEntity } from '../entities/journal-entry.entity';
import { JournalEntryStatus, JournalEntrySource } from '../../domain';

export class JournalEntryRepository extends EntityRepository<JournalEntryEntity> {
  constructor(em: EntityManager) {
    super(em, JournalEntryEntity);
  }

  async findByEntryNo(entryNo: string): Promise<JournalEntryEntity | null> {
    return this.findOne({ entry_no: entryNo }, { populate: ['lines'] });
  }

  async findBySource(
    source: JournalEntrySource,
    sourceRef?: string,
  ): Promise<JournalEntryEntity[]> {
    const where: any = { source };
    if (sourceRef) {
      where.source_ref = sourceRef;
    }
    return this.find(where, { populate: ['lines'] });
  }

  async findByStatus(status: JournalEntryStatus): Promise<JournalEntryEntity[]> {
    return this.find({ status }, { populate: ['lines'] });
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<JournalEntryEntity[]> {
    return this.find(
      {
        date: { $gte: startDate, $lte: endDate },
      },
      { populate: ['lines'] },
    );
  }
}

