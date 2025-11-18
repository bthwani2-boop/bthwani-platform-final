import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { TransferService } from './transfer.service';
import { AccountRepository } from '../../infrastructure/repositories/account.repository';
import { AccountService } from './account.service';
import { LedgerEngine } from './ledger-engine.service';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import { AccountEntity, AccountType, AccountStatus } from '../../infrastructure/entities/account.entity';

describe('TransferService', () => {
  let service: TransferService;
  let accountRepository: jest.Mocked<AccountRepository>;
  let accountService: jest.Mocked<AccountService>;
  let ledgerEngine: jest.Mocked<LedgerEngine>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockAccountRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByOwnerAndType: jest.fn(),
      update: jest.fn(),
    };

    const mockAccountService = {
      getAccount: jest.fn(),
      createAccount: jest.fn(),
      getAccountByOwnerAndType: jest.fn(),
      getOrCreateAccount: jest.fn(),
      updateAccountStatus: jest.fn(),
    };

    const mockLedgerEngine = {
      post: jest.fn(),
      verifyWalletLedgerParity: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const mockAuditLogger = {
      logTransfer: jest.fn(),
      logAccountCreation: jest.fn(),
      logAccountStatusChange: jest.fn(),
      logJournalPosting: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransferService,
        {
          provide: AccountRepository,
          useValue: mockAccountRepository,
        },
        {
          provide: AccountService,
          useValue: mockAccountService,
        },
        {
          provide: LedgerEngine,
          useValue: mockLedgerEngine,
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

    service = module.get<TransferService>(TransferService);
    accountRepository = module.get(AccountRepository);
    accountService = module.get(AccountService);
    ledgerEngine = module.get(LedgerEngine);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('transfer', () => {
    it('should transfer successfully between active accounts', async () => {
      const request = {
        fromAccountId: 'account_1',
        toAccountId: 'account_2',
        amount: 10000,
        currency: 'YER',
        description: 'Test transfer',
      };

      const fromAccount = new AccountEntity();
      fromAccount.id = 'account_1';
      fromAccount.status = AccountStatus.ACTIVE;

      const toAccount = new AccountEntity();
      toAccount.id = 'account_2';
      toAccount.status = AccountStatus.ACTIVE;

      accountService.getAccount
        .mockResolvedValueOnce(fromAccount)
        .mockResolvedValueOnce(toAccount);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logTransfer.mockResolvedValue(undefined);

      await service.transfer(request);

      expect(accountService.getAccount).toHaveBeenCalledWith('account_1');
      expect(accountService.getAccount).toHaveBeenCalledWith('account_2');
      expect(ledgerEngine.post).toHaveBeenCalledWith(
        expect.objectContaining({
          transactionRef: expect.stringMatching(/^transfer_/),
          entries: expect.arrayContaining([
            expect.objectContaining({
              accountId: 'account_1',
              entryType: 'debit',
              amount: 10000,
            }),
            expect.objectContaining({
              accountId: 'account_2',
              entryType: 'credit',
              amount: 10000,
            }),
          ]),
        }),
      );
      expect(auditLogger.logTransfer).toHaveBeenCalled();
      expect(logger.log).toHaveBeenCalledWith('Internal transfer completed', expect.objectContaining({
        fromAccountId: 'account_1',
        toAccountId: 'account_2',
        amount: 10000,
        currency: 'YER',
      }));
    });

    it('should throw BadRequestException when amount is zero or negative', async () => {
      const request = {
        fromAccountId: 'account_1',
        toAccountId: 'account_2',
        amount: 0,
      };

      await expect(service.transfer(request)).rejects.toThrow(BadRequestException);
      await expect(service.transfer(request)).rejects.toThrow('Transfer amount must be positive');
    });

    it('should throw BadRequestException when from account is not active', async () => {
      const request = {
        fromAccountId: 'account_1',
        toAccountId: 'account_2',
        amount: 10000,
      };

      const fromAccount = new AccountEntity();
      fromAccount.id = 'account_1';
      fromAccount.status = AccountStatus.SUSPENDED;

      const toAccount = new AccountEntity();
      toAccount.id = 'account_2';
      toAccount.status = AccountStatus.ACTIVE;

      accountService.getAccount
        .mockResolvedValueOnce(fromAccount)
        .mockResolvedValueOnce(toAccount);

      await expect(service.transfer(request)).rejects.toThrow(BadRequestException);
      await expect(service.transfer(request)).rejects.toThrow('Both accounts must be active');
    });

    it('should throw BadRequestException when to account is not active', async () => {
      const request = {
        fromAccountId: 'account_1',
        toAccountId: 'account_2',
        amount: 10000,
      };

      const fromAccount = new AccountEntity();
      fromAccount.id = 'account_1';
      fromAccount.status = AccountStatus.ACTIVE;

      const toAccount = new AccountEntity();
      toAccount.id = 'account_2';
      toAccount.status = AccountStatus.CLOSED;

      accountService.getAccount
        .mockResolvedValueOnce(fromAccount)
        .mockResolvedValueOnce(toAccount);

      await expect(service.transfer(request)).rejects.toThrow(BadRequestException);
      await expect(service.transfer(request)).rejects.toThrow('Both accounts must be active');
    });

    it('should use provided transactionRef when available', async () => {
      const request = {
        fromAccountId: 'account_1',
        toAccountId: 'account_2',
        amount: 10000,
        transactionRef: 'custom_txn_123',
      };

      const fromAccount = new AccountEntity();
      fromAccount.id = 'account_1';
      fromAccount.status = AccountStatus.ACTIVE;

      const toAccount = new AccountEntity();
      toAccount.id = 'account_2';
      toAccount.status = AccountStatus.ACTIVE;

      accountService.getAccount
        .mockResolvedValueOnce(fromAccount)
        .mockResolvedValueOnce(toAccount);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logTransfer.mockResolvedValue(undefined);

      await service.transfer(request);

      expect(ledgerEngine.post).toHaveBeenCalledWith(
        expect.objectContaining({
          transactionRef: 'custom_txn_123',
        }),
      );
    });

    it('should handle transfer with serviceRef and metadata', async () => {
      const request = {
        fromAccountId: 'account_1',
        toAccountId: 'account_2',
        amount: 10000,
        currency: 'YER',
        serviceRef: 'DSH',
        metadata: { orderId: 'order_123' },
      };

      const fromAccount = new AccountEntity();
      fromAccount.id = 'account_1';
      fromAccount.status = AccountStatus.ACTIVE;

      const toAccount = new AccountEntity();
      toAccount.id = 'account_2';
      toAccount.status = AccountStatus.ACTIVE;

      accountService.getAccount
        .mockResolvedValueOnce(fromAccount)
        .mockResolvedValueOnce(toAccount);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logTransfer.mockResolvedValue(undefined);

      await service.transfer(request);

      expect(ledgerEngine.post).toHaveBeenCalledWith(
        expect.objectContaining({
          entries: expect.arrayContaining([
            expect.objectContaining({
              serviceRef: 'DSH',
              metadata: { orderId: 'order_123' },
            }),
          ]),
        }),
      );
      expect(auditLogger.logTransfer).toHaveBeenCalledWith(
        expect.objectContaining({
          serviceRef: 'DSH',
        }),
      );
    });

    it('should use default currency YER when not provided', async () => {
      const request = {
        fromAccountId: 'account_1',
        toAccountId: 'account_2',
        amount: 10000,
      };

      const fromAccount = new AccountEntity();
      fromAccount.id = 'account_1';
      fromAccount.status = AccountStatus.ACTIVE;

      const toAccount = new AccountEntity();
      toAccount.id = 'account_2';
      toAccount.status = AccountStatus.ACTIVE;

      accountService.getAccount
        .mockResolvedValueOnce(fromAccount)
        .mockResolvedValueOnce(toAccount);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logTransfer.mockResolvedValue(undefined);

      await service.transfer(request);

      expect(ledgerEngine.post).toHaveBeenCalledWith(
        expect.objectContaining({
          entries: expect.arrayContaining([
            expect.objectContaining({
              currency: 'YER',
            }),
          ]),
        }),
      );
    });
  });
});

