import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { JournalLineEntity } from '../entities/journal-line.entity';

export class JournalLineRepository extends EntityRepository<JournalLineEntity> {
  constructor(em: EntityManager) {
    super(em, JournalLineEntity);
  }

  async findByJournalEntryId(
    journalEntryId: string,
  ): Promise<JournalLineEntity[]> {
    return this.find(
      { journal_entry_id: journalEntryId },
      { orderBy: { line_number: 'ASC' } },
    );
  }

  async findByLedgerAccountId(
    ledgerAccountId: string,
  ): Promise<JournalLineEntity[]> {
    return this.find({ ledger_account_id: ledgerAccountId });
  }

  async getAccountBalance(
    ledgerAccountId: string,
    asOfDate?: Date,
  ): Promise<{ debit: number; credit: number; balance: number }> {
    const where: any = { ledger_account_id: ledgerAccountId };
    if (asOfDate) {
      where.created_at = { $lte: asOfDate };
    }

    const lines = await this.find(where);
    const debit = lines.reduce((sum, line) => sum + Number(line.debit), 0);
    const credit = lines.reduce((sum, line) => sum + Number(line.credit), 0);
    const balance = debit - credit;

    return { debit, credit, balance };
  }
}

