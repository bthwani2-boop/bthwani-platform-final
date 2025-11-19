import { Test, TestingModule } from '@nestjs/testing';
import { BalanceService } from './balance.service';
import { AccountRepository } from '../../infrastructure/repositories/account.repository';
import { JournalEntryRepository } from '../../infrastructure/repositories/journal-entry.repository';
import { AccountService } from './account.service';
import { LoggerService } from '@core/services/logger.service';
import {
  AccountEntity,
  AccountType,
  AccountStatus,
} from '../../infrastructure/entities/account.entity';
import {
  JournalEntryEntity,
  EntryStatus,
  EntryCategory,
  EntryType,
} from '../../infrastructure/entities/journal-entry.entity';

describe('BalanceService', () => {
  let service: BalanceService;
  let accountRepository: jest.Mocked<AccountRepository>;
  let journalEntryRepository: jest.Mocked<JournalEntryRepository>;
  let accountService: jest.Mocked<AccountService>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockAccountRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByOwnerAndType: jest.fn(),
      update: jest.fn(),
    };

    const mockJournalEntryRepository = {
      computeBalance: jest.fn(),
      findByAccount: jest.fn(),
    };

    const mockAccountService = {
      getAccount: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BalanceService,
        {
          provide: AccountRepository,
          useValue: mockAccountRepository,
        },
        {
          provide: JournalEntryRepository,
          useValue: mockJournalEntryRepository,
        },
        {
          provide: AccountService,
          useValue: mockAccountService,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<BalanceService>(BalanceService);
    accountRepository = module.get(AccountRepository);
    journalEntryRepository = module.get(JournalEntryRepository);
    accountService = module.get(AccountService);
    logger = module.get(LoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getBalance', () => {
    it('should return balance successfully', async () => {
      const accountId = 'account_123';
      const account = new AccountEntity();
      account.id = accountId;
      account.attributes = { currency: 'YER' };

      accountService.getAccount.mockResolvedValue(account);
      journalEntryRepository.computeBalance.mockResolvedValue(50000);

      const result = await service.getBalance(accountId);

      expect(result).toEqual({
        accountId,
        balance: 50000,
        currency: 'YER',
        availableBalance: 50000,
        holdsBalance: 0,
      });
      expect(accountService.getAccount).toHaveBeenCalledWith(accountId);
      expect(journalEntryRepository.computeBalance).toHaveBeenCalledWith(accountId);
    });

    it('should use default currency YER when not in attributes', async () => {
      const accountId = 'account_456';
      const account = new AccountEntity();
      account.id = accountId;
      account.attributes = {};

      accountService.getAccount.mockResolvedValue(account);
      journalEntryRepository.computeBalance.mockResolvedValue(10000);

      const result = await service.getBalance(accountId);

      expect(result.currency).toBe('YER');
    });
  });

  describe('listTransactions', () => {
    it('should list transactions with pagination', async () => {
      const accountId = 'account_123';
      const account = new AccountEntity();
      account.id = accountId;

      const entries = [
        {
          id: 'entry_1',
          transaction_ref: 'txn_1',
          entry_type: EntryType.DEBIT,
          category: EntryCategory.TRANSFER,
          amount: 10000,
          currency: 'YER',
          created_at: new Date('2025-01-01'),
          posted_at: new Date('2025-01-01'),
        },
        {
          id: 'entry_2',
          transaction_ref: 'txn_2',
          entry_type: EntryType.CREDIT,
          category: EntryCategory.PAYMENT,
          amount: 5000,
          currency: 'YER',
          created_at: new Date('2025-01-02'),
          posted_at: new Date('2025-01-02'),
        },
      ] as JournalEntryEntity[];

      accountService.getAccount.mockResolvedValue(account);
      journalEntryRepository.findByAccount.mockResolvedValue(entries);

      const result = await service.listTransactions(accountId, { limit: 50 });

      expect(result.items).toHaveLength(2);
      expect(result.items[0]).toMatchObject({
        id: 'entry_1',
        transactionRef: 'txn_1',
        entryType: EntryType.DEBIT,
        amount: 10000,
      });
    });

    it('should handle cursor pagination', async () => {
      const accountId = 'account_123';
      const account = new AccountEntity();
      account.id = accountId;

      const entries = [
        {
          id: 'entry_1',
          transaction_ref: 'txn_1',
          entry_type: EntryType.DEBIT,
          category: EntryCategory.TRANSFER,
          amount: 10000,
          currency: 'YER',
          created_at: new Date('2025-01-01'),
          posted_at: new Date('2025-01-01'),
        },
      ] as JournalEntryEntity[];

      accountService.getAccount.mockResolvedValue(account);
      journalEntryRepository.findByAccount.mockResolvedValue(entries);

      const result = await service.listTransactions(accountId, {
        cursor: '2025-01-01T00:00:00.000Z',
        limit: 50,
      });

      expect(result.items).toHaveLength(1);
      expect(journalEntryRepository.findByAccount).toHaveBeenCalledWith(
        accountId,
        expect.objectContaining({
          cursor: '2025-01-01T00:00:00.000Z',
          limit: 51,
          status: EntryStatus.POSTED,
        }),
      );
    });

    it('should filter by serviceRef', async () => {
      const accountId = 'account_123';
      const account = new AccountEntity();
      account.id = accountId;

      const entries = [
        {
          id: 'entry_1',
          transaction_ref: 'txn_1',
          entry_type: EntryType.DEBIT,
          category: EntryCategory.TRANSFER,
          amount: 10000,
          currency: 'YER',
          service_ref: 'DSH',
          created_at: new Date('2025-01-01'),
          posted_at: new Date('2025-01-01'),
        },
        {
          id: 'entry_2',
          transaction_ref: 'txn_2',
          entry_type: EntryType.CREDIT,
          category: EntryCategory.PAYMENT,
          amount: 5000,
          currency: 'YER',
          service_ref: 'ARB',
          created_at: new Date('2025-01-02'),
          posted_at: new Date('2025-01-02'),
        },
      ] as JournalEntryEntity[];

      accountService.getAccount.mockResolvedValue(account);
      journalEntryRepository.findByAccount.mockResolvedValue(entries);

      const result = await service.listTransactions(accountId, {
        serviceRef: 'DSH',
        limit: 50,
      });

      expect(result.items).toHaveLength(1);
      expect(result.items[0]?.serviceRef).toBe('DSH');
    });

    it('should return nextCursor when hasMore', async () => {
      const accountId = 'account_123';
      const account = new AccountEntity();
      account.id = accountId;

      const entries = Array.from({ length: 51 }, (_, i) => ({
        id: `entry_${i}`,
        transaction_ref: `txn_${i}`,
        entry_type: EntryType.DEBIT,
        category: EntryCategory.TRANSFER,
        amount: 1000,
        currency: 'YER',
        created_at: new Date(`2025-01-${String(i + 1).padStart(2, '0')}`),
        posted_at: new Date(`2025-01-${String(i + 1).padStart(2, '0')}`),
      })) as JournalEntryEntity[];

      accountService.getAccount.mockResolvedValue(account);
      journalEntryRepository.findByAccount.mockResolvedValue(entries);

      const result = await service.listTransactions(accountId, { limit: 50 });

      expect(result.items).toHaveLength(50);
      expect(result.nextCursor).toBeDefined();
    });
  });

  describe('getStatement', () => {
    it('should return statement with masked IDs', async () => {
      const accountId = 'account_123';
      const dateFrom = new Date('2025-01-01');
      const dateTo = new Date('2025-01-31');

      const entries = [
        {
          id: 'entry_12345678',
          transaction_ref: 'txn_12345678',
          entry_type: EntryType.DEBIT,
          category: EntryCategory.TRANSFER,
          amount: 10000,
          currency: 'YER',
          created_at: new Date('2025-01-15'),
          posted_at: new Date('2025-01-15'),
        },
      ] as JournalEntryEntity[];

      journalEntryRepository.findByAccount.mockResolvedValue(entries);

      const result = await service.getStatement(accountId, dateFrom, dateTo, 'masked');

      expect(result).toHaveLength(1);
      expect(result[0]?.id).toMatch(/^entry\*\*\*\*/);
      expect(result[0]?.transactionRef).toMatch(/^txn\*\*\*\*/);
    });

    it('should return statement with unmasked IDs', async () => {
      const accountId = 'account_123';
      const dateFrom = new Date('2025-01-01');
      const dateTo = new Date('2025-01-31');

      const entries = [
        {
          id: 'entry_12345678',
          transaction_ref: 'txn_12345678',
          entry_type: EntryType.DEBIT,
          category: EntryCategory.TRANSFER,
          amount: 10000,
          currency: 'YER',
          created_at: new Date('2025-01-15'),
          posted_at: new Date('2025-01-15'),
        },
      ] as JournalEntryEntity[];

      journalEntryRepository.findByAccount.mockResolvedValue(entries);

      const result = await service.getStatement(accountId, dateFrom, dateTo, 'unmasked');

      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('entry_12345678');
      expect(result[0]?.transactionRef).toBe('txn_12345678');
    });

    it('should filter by date range', async () => {
      const accountId = 'account_123';
      const dateFrom = new Date('2025-01-15');
      const dateTo = new Date('2025-01-20');

      const entries = [
        {
          id: 'entry_1',
          transaction_ref: 'txn_1',
          entry_type: EntryType.DEBIT,
          category: EntryCategory.TRANSFER,
          amount: 10000,
          currency: 'YER',
          created_at: new Date('2025-01-10'),
          posted_at: new Date('2025-01-10'),
        },
        {
          id: 'entry_2',
          transaction_ref: 'txn_2',
          entry_type: EntryType.CREDIT,
          category: EntryCategory.PAYMENT,
          amount: 5000,
          currency: 'YER',
          created_at: new Date('2025-01-18'),
          posted_at: new Date('2025-01-18'),
        },
      ] as JournalEntryEntity[];

      journalEntryRepository.findByAccount.mockResolvedValue(entries);

      const result = await service.getStatement(accountId, dateFrom, dateTo, 'unmasked');

      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('entry_2');
    });
  });
});
