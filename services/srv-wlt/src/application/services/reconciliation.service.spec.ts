import { Test, TestingModule } from '@nestjs/testing';
import { ReconciliationService } from './reconciliation.service';
import { JournalEntryRepository } from '../../infrastructure/repositories/journal-entry.repository';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import { JournalEntryEntity, EntryType } from '../../infrastructure/entities/journal-entry.entity';

describe('ReconciliationService', () => {
  let service: ReconciliationService;
  let journalEntryRepository: jest.Mocked<JournalEntryRepository>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockJournalEntryRepository = {
      findByTransactionRef: jest.fn(),
      computeBalance: jest.fn(),
      findByAccount: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const mockAuditLogger = {
      logReconciliation: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReconciliationService,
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

    service = module.get<ReconciliationService>(ReconciliationService);
    journalEntryRepository = module.get(JournalEntryRepository);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('importProviderStatement', () => {
    it('should reconcile statement successfully with all matched', async () => {
      const provider = 'kuraimi_epay';
      const statement = [
        {
          transaction_ref: 'txn_1',
          amount: 10000,
          currency: 'YER',
          status: 'succeeded',
        },
        {
          transaction_ref: 'txn_2',
          amount: 5000,
          currency: 'YER',
          status: 'succeeded',
        },
      ];

      const entries1 = [
        {
          id: 'entry_1',
          transaction_ref: 'txn_1',
          entry_type: EntryType.CREDIT,
          amount: 10000,
        },
      ] as JournalEntryEntity[];

      const entries2 = [
        {
          id: 'entry_2',
          transaction_ref: 'txn_2',
          entry_type: EntryType.CREDIT,
          amount: 5000,
        },
      ] as JournalEntryEntity[];

      journalEntryRepository.findByTransactionRef
        .mockResolvedValueOnce(entries1)
        .mockResolvedValueOnce(entries2);
      auditLogger.logReconciliation.mockResolvedValue(undefined);

      const result = await service.importProviderStatement(provider, statement);

      expect(result).toEqual({
        matched: 2,
        mismatched: 0,
        missing: 0,
      });
      expect(auditLogger.logReconciliation).toHaveBeenCalledWith({
        provider,
        matched: 2,
        mismatched: 0,
        missing: 0,
      });
    });

    it('should detect missing entries', async () => {
      const provider = 'kuraimi_epay';
      const statement = [
        {
          transaction_ref: 'txn_missing',
          amount: 10000,
          currency: 'YER',
          status: 'succeeded',
        },
      ];

      journalEntryRepository.findByTransactionRef.mockResolvedValue([]);
      auditLogger.logReconciliation.mockResolvedValue(undefined);

      const result = await service.importProviderStatement(provider, statement);

      expect(result).toEqual({
        matched: 0,
        mismatched: 0,
        missing: 1,
      });
      expect(logger.warn).toHaveBeenCalledWith(
        'Provider statement entry not found in ledger',
        expect.objectContaining({
          provider,
          transaction_ref: 'txn_missing',
        }),
      );
    });

    it('should detect mismatched amounts', async () => {
      const provider = 'kuraimi_epay';
      const statement = [
        {
          transaction_ref: 'txn_1',
          amount: 10000,
          currency: 'YER',
          status: 'succeeded',
        },
      ];

      const entries = [
        {
          id: 'entry_1',
          transaction_ref: 'txn_1',
          entry_type: EntryType.CREDIT,
          amount: 5000,
        },
      ] as JournalEntryEntity[];

      journalEntryRepository.findByTransactionRef.mockResolvedValue(entries);
      auditLogger.logReconciliation.mockResolvedValue(undefined);

      const result = await service.importProviderStatement(provider, statement);

      expect(result).toEqual({
        matched: 0,
        mismatched: 1,
        missing: 0,
      });
      expect(logger.warn).toHaveBeenCalledWith(
        'Provider statement amount mismatch',
        expect.objectContaining({
          provider,
          transaction_ref: 'txn_1',
          provider_amount: 10000,
          ledger_amount: 5000,
        }),
      );
    });
  });
});

