import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AccountService } from './account.service';
import { AccountRepository } from '../../infrastructure/repositories/account.repository';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import {
  AccountEntity,
  AccountType,
  AccountStatus,
} from '../../infrastructure/entities/account.entity';

describe('AccountService', () => {
  let service: AccountService;
  let accountRepository: jest.Mocked<AccountRepository>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockAccountRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByOwnerAndType: jest.fn(),
      update: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const mockAuditLogger = {
      logAccountCreation: jest.fn(),
      logAccountStatusChange: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountService,
        {
          provide: AccountRepository,
          useValue: mockAccountRepository,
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

    service = module.get<AccountService>(AccountService);
    accountRepository = module.get(AccountRepository);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createAccount', () => {
    it('should create account successfully with all fields', async () => {
      const request = {
        accountType: AccountType.USER,
        ownerId: 'user_123',
        serviceRef: 'DSH',
        limits: {
          max_balance: 1000000,
          max_transfer: 50000,
          daily_limit: 200000,
        },
        attributes: {
          region: 'Sanaa',
        },
      };

      const createdAccount = new AccountEntity();
      createdAccount.id = 'account_123';
      createdAccount.account_type = AccountType.USER;
      createdAccount.owner_id = 'user_123';
      createdAccount.service_ref = 'DSH';
      createdAccount.status = AccountStatus.ACTIVE;
      createdAccount.limits = request.limits;
      createdAccount.attributes = request.attributes;

      accountRepository.create.mockResolvedValue(createdAccount);
      auditLogger.logAccountCreation.mockResolvedValue(undefined);

      const result = await service.createAccount(request);

      expect(result).toEqual(createdAccount);
      expect(accountRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          account_type: AccountType.USER,
          owner_id: 'user_123',
          service_ref: 'DSH',
          status: AccountStatus.ACTIVE,
          limits: request.limits,
          attributes: request.attributes,
        }),
      );
      expect(auditLogger.logAccountCreation).toHaveBeenCalledWith({
        accountId: 'account_123',
        accountType: AccountType.USER,
        ownerId: 'user_123',
      });
      expect(logger.log).toHaveBeenCalledWith('Account created', {
        accountId: 'account_123',
        accountType: AccountType.USER,
        ownerId: 'user_123',
      });
    });

    it('should create account with minimal fields', async () => {
      const request = {
        accountType: AccountType.PLATFORM,
      };

      const createdAccount = new AccountEntity();
      createdAccount.id = 'account_456';
      createdAccount.account_type = AccountType.PLATFORM;
      createdAccount.status = AccountStatus.ACTIVE;

      accountRepository.create.mockResolvedValue(createdAccount);
      auditLogger.logAccountCreation.mockResolvedValue(undefined);

      const result = await service.createAccount(request);

      expect(result).toEqual(createdAccount);
      expect(accountRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          account_type: AccountType.PLATFORM,
          status: AccountStatus.ACTIVE,
        }),
      );
      expect(auditLogger.logAccountCreation).toHaveBeenCalledWith({
        accountId: 'account_456',
        accountType: AccountType.PLATFORM,
      });
    });

    it('should create account with optional fields', async () => {
      const request = {
        accountType: AccountType.PARTNER,
        ownerId: 'partner_789',
        serviceRef: 'ARB',
      };

      const createdAccount = new AccountEntity();
      createdAccount.id = 'account_789';
      createdAccount.account_type = AccountType.PARTNER;
      createdAccount.owner_id = 'partner_789';
      createdAccount.service_ref = 'ARB';
      createdAccount.status = AccountStatus.ACTIVE;

      accountRepository.create.mockResolvedValue(createdAccount);
      auditLogger.logAccountCreation.mockResolvedValue(undefined);

      const result = await service.createAccount(request);

      expect(result).toEqual(createdAccount);
      expect(accountRepository.create).toHaveBeenCalled();
      expect(auditLogger.logAccountCreation).toHaveBeenCalled();
    });
  });

  describe('getAccount', () => {
    it('should return account when found', async () => {
      const accountId = 'account_123';
      const account = new AccountEntity();
      account.id = accountId;
      account.account_type = AccountType.USER;
      account.status = AccountStatus.ACTIVE;

      accountRepository.findOne.mockResolvedValue(account);

      const result = await service.getAccount(accountId);

      expect(result).toEqual(account);
      expect(accountRepository.findOne).toHaveBeenCalledWith(accountId);
    });

    it('should throw NotFoundException when account not found', async () => {
      const accountId = 'non_existent';

      accountRepository.findOne.mockResolvedValue(null);

      await expect(service.getAccount(accountId)).rejects.toThrow(NotFoundException);
      await expect(service.getAccount(accountId)).rejects.toThrow(
        'Account not found: non_existent',
      );
    });
  });

  describe('getAccountByOwnerAndType', () => {
    it('should return account when found', async () => {
      const ownerId = 'user_123';
      const accountType = AccountType.USER;
      const account = new AccountEntity();
      account.id = 'account_123';
      account.owner_id = ownerId;
      account.account_type = accountType;

      accountRepository.findByOwnerAndType.mockResolvedValue(account);

      const result = await service.getAccountByOwnerAndType(ownerId, accountType);

      expect(result).toEqual(account);
      expect(accountRepository.findByOwnerAndType).toHaveBeenCalledWith(ownerId, accountType);
    });

    it('should return null when account not found', async () => {
      const ownerId = 'user_999';
      const accountType = AccountType.USER;

      accountRepository.findByOwnerAndType.mockResolvedValue(null);

      const result = await service.getAccountByOwnerAndType(ownerId, accountType);

      expect(result).toBeNull();
      expect(accountRepository.findByOwnerAndType).toHaveBeenCalledWith(ownerId, accountType);
    });
  });

  describe('getOrCreateAccount', () => {
    it('should return existing account when found', async () => {
      const request = {
        ownerId: 'user_123',
        accountType: AccountType.USER,
      };

      const existingAccount = new AccountEntity();
      existingAccount.id = 'account_123';
      existingAccount.owner_id = 'user_123';
      existingAccount.account_type = AccountType.USER;

      accountRepository.findByOwnerAndType.mockResolvedValue(existingAccount);

      const result = await service.getOrCreateAccount(request);

      expect(result).toEqual(existingAccount);
      expect(accountRepository.findByOwnerAndType).toHaveBeenCalledWith(
        'user_123',
        AccountType.USER,
      );
      expect(accountRepository.create).not.toHaveBeenCalled();
    });

    it('should create new account when not found', async () => {
      const request = {
        ownerId: 'user_456',
        accountType: AccountType.USER,
        serviceRef: 'DSH',
      };

      accountRepository.findByOwnerAndType.mockResolvedValue(null);

      const newAccount = new AccountEntity();
      newAccount.id = 'account_456';
      newAccount.owner_id = 'user_456';
      newAccount.account_type = AccountType.USER;
      newAccount.service_ref = 'DSH';
      newAccount.status = AccountStatus.ACTIVE;

      accountRepository.create.mockResolvedValue(newAccount);
      auditLogger.logAccountCreation.mockResolvedValue(undefined);

      const result = await service.getOrCreateAccount(request);

      expect(result).toEqual(newAccount);
      expect(accountRepository.findByOwnerAndType).toHaveBeenCalledWith(
        'user_456',
        AccountType.USER,
      );
      expect(accountRepository.create).toHaveBeenCalled();
    });

    it('should handle string account type', async () => {
      const request = {
        ownerId: 'user_789',
        accountType: 'partner' as AccountType | string,
      };

      accountRepository.findByOwnerAndType.mockResolvedValue(null);

      const newAccount = new AccountEntity();
      newAccount.id = 'account_789';
      newAccount.owner_id = 'user_789';
      newAccount.account_type = AccountType.PARTNER;
      newAccount.status = AccountStatus.ACTIVE;

      accountRepository.create.mockResolvedValue(newAccount);
      auditLogger.logAccountCreation.mockResolvedValue(undefined);

      const result = await service.getOrCreateAccount(request);

      expect(result).toEqual(newAccount);
      expect(accountRepository.findByOwnerAndType).toHaveBeenCalledWith(
        'user_789',
        AccountType.PARTNER,
      );
    });

    it('should create account without ownerId', async () => {
      const request = {
        accountType: AccountType.PLATFORM,
        serviceRef: 'WLT',
      };

      accountRepository.findByOwnerAndType.mockResolvedValue(null);

      const newAccount = new AccountEntity();
      newAccount.id = 'account_platform';
      newAccount.account_type = AccountType.PLATFORM;
      newAccount.service_ref = 'WLT';
      newAccount.status = AccountStatus.ACTIVE;

      accountRepository.create.mockResolvedValue(newAccount);
      auditLogger.logAccountCreation.mockResolvedValue(undefined);

      const result = await service.getOrCreateAccount(request);

      expect(result).toEqual(newAccount);
      expect(accountRepository.findByOwnerAndType).not.toHaveBeenCalled();
      expect(accountRepository.create).toHaveBeenCalled();
    });
  });

  describe('updateAccountStatus', () => {
    it('should update account status successfully', async () => {
      const accountId = 'account_123';
      const newStatus = AccountStatus.SUSPENDED;
      const userId = 'admin_123';

      const account = new AccountEntity();
      account.id = accountId;
      account.status = AccountStatus.ACTIVE;

      accountRepository.findOne.mockResolvedValue(account);
      accountRepository.update.mockResolvedValue(account);
      auditLogger.logAccountStatusChange.mockResolvedValue(undefined);

      const result = await service.updateAccountStatus(accountId, newStatus, userId);

      expect(result.status).toBe(newStatus);
      expect(accountRepository.findOne).toHaveBeenCalledWith(accountId);
      expect(accountRepository.update).toHaveBeenCalledWith(
        expect.objectContaining({
          id: accountId,
          status: newStatus,
        }),
      );
      expect(auditLogger.logAccountStatusChange).toHaveBeenCalledWith({
        accountId,
        previousStatus: AccountStatus.ACTIVE,
        newStatus,
        userId,
      });
      expect(logger.log).toHaveBeenCalledWith('Account status updated', {
        accountId,
        previousStatus: AccountStatus.ACTIVE,
        newStatus,
      });
    });

    it('should update account status without userId', async () => {
      const accountId = 'account_456';
      const newStatus = AccountStatus.CLOSED;

      const account = new AccountEntity();
      account.id = accountId;
      account.status = AccountStatus.ACTIVE;

      accountRepository.findOne.mockResolvedValue(account);
      accountRepository.update.mockResolvedValue(account);
      auditLogger.logAccountStatusChange.mockResolvedValue(undefined);

      const result = await service.updateAccountStatus(accountId, newStatus);

      expect(result.status).toBe(newStatus);
      expect(auditLogger.logAccountStatusChange).toHaveBeenCalledWith({
        accountId,
        previousStatus: AccountStatus.ACTIVE,
        newStatus,
      });
    });

    it('should throw NotFoundException when account not found', async () => {
      const accountId = 'non_existent';
      const newStatus = AccountStatus.SUSPENDED;

      accountRepository.findOne.mockResolvedValue(null);

      await expect(service.updateAccountStatus(accountId, newStatus)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
