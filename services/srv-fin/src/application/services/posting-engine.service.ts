import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { JournalEntryEntity } from '../../infrastructure/entities/journal-entry.entity';
import { JournalLineEntity } from '../../infrastructure/entities/journal-line.entity';
import { LedgerAccountEntity } from '../../infrastructure/entities/ledger-account.entity';
import {
  JournalEntryStatus,
  JournalEntrySource,
  DimensionTags,
} from '../../domain';
import { FIN_CONFIG } from '../../config';

export interface JournalLineInput {
  ledger_account_id: string;
  debit: number;
  credit: number;
  description?: string;
  dimension_tags?: DimensionTags;
}

export interface CreateJournalEntryInput {
  date: Date;
  source: JournalEntrySource;
  source_ref?: string;
  description?: string;
  lines: JournalLineInput[];
  created_by: string;
}

@Injectable()
export class PostingEngine {
  constructor(
    @InjectRepository(JournalEntryEntity)
    private readonly journalEntryRepo: EntityRepository<JournalEntryEntity>,
    @InjectRepository(JournalLineEntity)
    private readonly journalLineRepo: EntityRepository<JournalLineEntity>,
    @InjectRepository(LedgerAccountEntity)
    private readonly ledgerAccountRepo: EntityRepository<LedgerAccountEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  /**
   * Create and post a journal entry with balance validation
   * Enforces G-LEDGER-INVARIANTS guard
   */
  async createJournalEntry(
    input: CreateJournalEntryInput,
  ): Promise<JournalEntryEntity> {
    // Validate balance: sum(debits) must equal sum(credits)
    const totalDebit = input.lines.reduce((sum, line) => sum + line.debit, 0);
    const totalCredit = input.lines.reduce(
      (sum, line) => sum + line.credit,
      0,
    );

    if (totalDebit !== totalCredit) {
      throw new BadRequestException(
        `Journal entry is not balanced: debits=${totalDebit}, credits=${totalCredit}`,
      );
    }

    // Validate all ledger accounts exist and are postable
    for (const line of input.lines) {
      const account = await this.ledgerAccountRepo.findOne({
        id: line.ledger_account_id,
      });

      if (!account) {
        throw new BadRequestException(
          `Ledger account not found: ${line.ledger_account_id}`,
        );
      }

      if (!account.is_postable) {
        throw new BadRequestException(
          `Ledger account is not postable: ${account.code}`,
        );
      }

      if (!account.is_active) {
        throw new BadRequestException(
          `Ledger account is not active: ${account.code}`,
        );
      }
    }

    // Generate entry number
    const entryNo = await this.generateEntryNumber(input.date);

    // Create journal entry
    const journalEntry = new JournalEntryEntity();
    journalEntry.entry_no = entryNo;
    journalEntry.date = input.date;
    journalEntry.source = input.source;
    journalEntry.source_ref = input.source_ref;
    journalEntry.description = input.description;
    journalEntry.created_by = input.created_by;
    journalEntry.status = FIN_CONFIG.JOURNAL_ENTRY_AUTO_APPROVE
      ? JournalEntryStatus.POSTED
      : JournalEntryStatus.DRAFT;

    if (FIN_CONFIG.JOURNAL_ENTRY_AUTO_APPROVE) {
      journalEntry.approved_by = input.created_by;
      journalEntry.approved_at = new Date();
    }

    this.em.persist(journalEntry);

    // Create journal lines
    for (let i = 0; i < input.lines.length; i++) {
      const lineInput = input.lines[i];
      const line = new JournalLineEntity();
      line.journal_entry = journalEntry;
      line.line_number = i + 1;
      line.ledger_account_id = lineInput.ledger_account_id;
      line.debit = lineInput.debit;
      line.credit = lineInput.credit;
      line.description = lineInput.description;
      line.dimension_tags = lineInput.dimension_tags as Record<string, string>;
      line.currency = FIN_CONFIG.DEFAULT_CURRENCY;

      this.em.persist(line);
    }

    await this.em.flush();

    // Reload with relations
    return this.journalEntryRepo.findOne(
      { id: journalEntry.id },
      { populate: ['lines'] },
    ) as Promise<JournalEntryEntity>;
  }

  /**
   * Post a draft journal entry
   */
  async postJournalEntry(
    entryId: string,
    approvedBy: string,
  ): Promise<JournalEntryEntity> {
    const entry = await this.journalEntryRepo.findOne(
      { id: entryId },
      { populate: ['lines'] },
    );

    if (!entry) {
      throw new BadRequestException(`Journal entry not found: ${entryId}`);
    }

    if (entry.status !== JournalEntryStatus.DRAFT) {
      throw new BadRequestException(
        `Journal entry is not in draft status: ${entry.status}`,
      );
    }

    entry.status = JournalEntryStatus.POSTED;
    entry.approved_by = approvedBy;
    entry.approved_at = new Date();

    await this.em.flush();

    return entry;
  }

  /**
   * Reverse a posted journal entry
   */
  async reverseJournalEntry(
    entryId: string,
    reversedBy: string,
  ): Promise<JournalEntryEntity> {
    const originalEntry = await this.journalEntryRepo.findOne(
      { id: entryId },
      { populate: ['lines'] },
    );

    if (!originalEntry) {
      throw new BadRequestException(`Journal entry not found: ${entryId}`);
    }

    if (originalEntry.status !== JournalEntryStatus.POSTED) {
      throw new BadRequestException(
        `Journal entry is not posted: ${originalEntry.status}`,
      );
    }

    // Create reversal entry
    const reversalLines: JournalLineInput[] =
      originalEntry.lines?.map((line) => ({
        ledger_account_id: line.ledger_account_id,
        debit: line.credit, // Swap debit/credit
        credit: line.debit,
        description: `Reversal of ${originalEntry.entry_no}`,
        dimension_tags: line.dimension_tags as DimensionTags,
      })) || [];

    const reversalEntry = await this.createJournalEntry({
      date: new Date(),
      source: originalEntry.source,
      source_ref: `REV-${originalEntry.entry_no}`,
      description: `Reversal of ${originalEntry.entry_no}`,
      lines: reversalLines,
      created_by: reversedBy,
    });

    // Mark original as reversed
    originalEntry.status = JournalEntryStatus.REVERSED;
    await this.em.flush();

    return reversalEntry;
  }

  private async generateEntryNumber(date: Date): Promise<string> {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const prefix = `${FIN_CONFIG.JOURNAL_ENTRY_NUMBER_PREFIX}-${year}${month}`;

    const lastEntry = await this.journalEntryRepo.findOne(
      { entry_no: { $like: `${prefix}%` } },
      { orderBy: { entry_no: 'DESC' } },
    );

    let sequence = 1;
    if (lastEntry) {
      const lastSeq = parseInt(
        lastEntry.entry_no.substring(prefix.length + 1),
        10,
      );
      if (!isNaN(lastSeq)) {
        sequence = lastSeq + 1;
      }
    }

    return `${prefix}-${String(sequence).padStart(6, '0')}`;
  }
}

