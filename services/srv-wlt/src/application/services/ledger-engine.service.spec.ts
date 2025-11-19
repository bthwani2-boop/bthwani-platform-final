import { Test, TestingModule } from '@nestjs/testing';
import { EntityManager } from '@mikro-orm/core';
import { LedgerEngine } from './ledger-engine.service';
import { JournalEntryRepository } from '../../infrastructure/repositories/journal-entry.repository';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import {
  JournalEntryEntity,
  EntryType,
  EntryCategory,
  EntryStatus,
} from '../../infrastructure/entities/journal-entry.entity';

describe('LedgerEngine', () => {
  let service: LedgerEngine;
  let em: jest.Mocked<EntityManager>;
  let journalEntryRepository: jest.Mocked<JournalEntryRepository>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockEm = {
      transactional: jest.fn(),
      persist: jest.fn(),
      flush: jest.fn(),
    };

    const mockJournalEntryRepository = {
      verifyBalanced: jest.fn(),
      computeBalance: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const mockAuditLogger = {
      logJournalPosting: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LedgerEngine,
        {
          provide: EntityManager,
          useValue: mockEm,
        },
        {
          provide: JournalEntryRepository,
          useValue: mockJournalEntryRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
        {
          provide: AuditLoggerService,
          useValue: mockAuditLogger,
        },
      ],
    }).compile();

    service = module.get<LedgerEngine>(LedgerEngine);
    em = module.get(EntityManager);
    journalEntryRepository = module.get(JournalEntryRepository);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('post', () => {
    it('should post balanced entries successfully', async () => {
      const request = {
        transactionRef: 'txn_123',
        entries: [
          {
            accountId: 'account_1',
            entryType: EntryType.DEBIT,
            category: EntryCategory.PAYMENT,
            amount: 10000,
            currency: 'YER',
            description: 'Payment debit',
          },
          {
            accountId: 'account_2',
            entryType: EntryType.CREDIT,
            category: EntryCategory.PAYMENT,
            amount: 10000,
            currency: 'YER',
            description: 'Payment credit',
          },
        ],
      };

      const journalEntries = request.entries.map((entry) => {
        const je = new JournalEntryEntity();
        je.account_id = entry.accountId;
        je.entry_type = entry.entryType;
        je.category = entry.category;
        je.amount = entry.amount;
        je.currency = entry.currency || 'YER';
        je.transaction_ref = request.transactionRef;
        je.description = entry.description;
        je.status = EntryStatus.POSTED;
        je.posted_at = new Date();
        return je;
      });

      em.transactional.mockImplementation(async (callback) => {
        return await callback(em);
      });
      em.persist.mockResolvedValue(undefined);
      em.flush.mockResolvedValue(undefined);
      journalEntryRepository.verifyBalanced.mockResolvedValue(true);
      auditLogger.logJournalPosting.mockResolvedValue(undefined);

      const result = await service.post(request);

      expect(result).toHaveLength(2);
      expect(em.transactional).toHaveBeenCalled();
      expect(em.persist).toHaveBeenCalledTimes(2);
      expect(em.flush).toHaveBeenCalled();
      expect(journalEntryRepository.verifyBalanced).toHaveBeenCalledWith('txn_123');
      expect(auditLogger.logJournalPosting).toHaveBeenCalledWith({
        transactionRef: 'txn_123',
        entryCount: 2,
        debitSum: 10000,
        creditSum: 10000,
      });
      expect(logger.log).toHaveBeenCalledWith('Journal posting completed', {
        transactionRef: 'txn_123',
        entryCount: 2,
        debitSum: 10000,
        creditSum: 10000,
      });
    });

    it('should throw error when entries are empty', async () => {
      const request = {
        transactionRef: 'txn_123',
        entries: [],
      };

      await expect(service.post(request)).rejects.toThrow('No entries provided for posting');
    });

    it('should throw error when entries are unbalanced', async () => {
      const request = {
        transactionRef: 'txn_123',
        entries: [
          {
            accountId: 'account_1',
            entryType: EntryType.DEBIT,
            category: EntryCategory.PAYMENT,
            amount: 10000,
          },
          {
            accountId: 'account_2',
            entryType: EntryType.CREDIT,
            category: EntryCategory.PAYMENT,
            amount: 5000,
          },
        ],
      };

      await expect(service.post(request)).rejects.toThrow('Unbalanced posting');
    });

    it('should handle entries with optional fields', async () => {
      const request = {
        transactionRef: 'txn_456',
        entries: [
          {
            accountId: 'account_1',
            entryType: EntryType.DEBIT,
            category: EntryCategory.TRANSFER,
            amount: 5000,
            serviceRef: 'DSH',
            metadata: { orderId: 'order_123' },
          },
          {
            accountId: 'account_2',
            entryType: EntryType.CREDIT,
            category: EntryCategory.TRANSFER,
            amount: 5000,
            serviceRef: 'DSH',
            metadata: { orderId: 'order_123' },
          },
        ],
      };

      em.transactional.mockImplementation(async (callback) => {
        return await callback(em);
      });
      em.persist.mockResolvedValue(undefined);
      em.flush.mockResolvedValue(undefined);
      journalEntryRepository.verifyBalanced.mockResolvedValue(true);
      auditLogger.logJournalPosting.mockResolvedValue(undefined);

      const result = await service.post(request);

      expect(result).toHaveLength(2);
      expect(em.transactional).toHaveBeenCalled();
    });

    it('should throw error when verification fails', async () => {
      const request = {
        transactionRef: 'txn_789',
        entries: [
          {
            accountId: 'account_1',
            entryType: EntryType.DEBIT,
            category: EntryCategory.PAYMENT,
            amount: 10000,
          },
          {
            accountId: 'account_2',
            entryType: EntryType.CREDIT,
            category: EntryCategory.PAYMENT,
            amount: 10000,
          },
        ],
      };

      em.transactional.mockImplementation(async (callback) => {
        return await callback(em);
      });
      em.persist.mockResolvedValue(undefined);
      em.flush.mockResolvedValue(undefined);
      journalEntryRepository.verifyBalanced.mockResolvedValue(false);

      await expect(service.post(request)).rejects.toThrow('Posting verification failed');
      expect(logger.error).toHaveBeenCalledWith('Posting verification failed', undefined, {
        transactionRef: 'txn_789',
      });
    });
  });

  describe('verifyWalletLedgerParity', () => {
    it('should verify wallet ledger parity', async () => {
      const accountId = 'account_123';
      journalEntryRepository.computeBalance.mockResolvedValue(50000);

      const result = await service.verifyWalletLedgerParity(accountId);

      expect(result).toBe(true);
      expect(journalEntryRepository.computeBalance).toHaveBeenCalledWith(accountId);
    });
  });
});
