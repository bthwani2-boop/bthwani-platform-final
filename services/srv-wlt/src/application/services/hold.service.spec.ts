import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { HoldService } from './hold.service';
import { HoldRepository } from '../../infrastructure/repositories/hold.repository';
import { AccountService } from './account.service';
import { LedgerEngine } from './ledger-engine.service';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import { AccountEntity, AccountStatus } from '../../infrastructure/entities/account.entity';
import { HoldEntity, HoldStatus } from '../../infrastructure/entities/hold.entity';

describe('HoldService', () => {
  let service: HoldService;
  let holdRepository: jest.Mocked<HoldRepository>;
  let accountService: jest.Mocked<AccountService>;
  let ledgerEngine: jest.Mocked<LedgerEngine>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockHoldRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByExternalRef: jest.fn(),
      update: jest.fn(),
    };

    const mockAccountService = {
      getAccount: jest.fn(),
    };

    const mockLedgerEngine = {
      post: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const mockAuditLogger = {
      logHoldCreation: jest.fn(),
      logHoldRelease: jest.fn(),
      logHoldCapture: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HoldService,
        {
          provide: HoldRepository,
          useValue: mockHoldRepository,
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

    service = module.get<HoldService>(HoldService);
    holdRepository = module.get(HoldRepository);
    accountService = module.get(AccountService);
    ledgerEngine = module.get(LedgerEngine);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createHold', () => {
    it('should create hold successfully', async () => {
      const request = {
        accountId: 'account_123',
        amount: 10000,
        currency: 'YER',
        externalRef: 'order_123',
        serviceRef: 'DSH',
      };

      const account = new AccountEntity();
      account.id = 'account_123';
      account.status = AccountStatus.ACTIVE;

      const createdHold = new HoldEntity();
      createdHold.id = 'hold_123';
      createdHold.account_id = 'account_123';
      createdHold.amount = 10000;
      createdHold.currency = 'YER';
      createdHold.external_ref = 'order_123';
      createdHold.service_ref = 'DSH';
      createdHold.status = HoldStatus.ACTIVE;

      accountService.getAccount.mockResolvedValue(account);
      holdRepository.findByExternalRef.mockResolvedValue(null);
      holdRepository.create.mockResolvedValue(createdHold);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logHoldCreation.mockResolvedValue(undefined);

      const result = await service.createHold(request);

      expect(result).toEqual(createdHold);
      expect(accountService.getAccount).toHaveBeenCalledWith('account_123');
      expect(holdRepository.findByExternalRef).toHaveBeenCalledWith('order_123', 'DSH');
      expect(holdRepository.create).toHaveBeenCalled();
      expect(ledgerEngine.post).toHaveBeenCalled();
      expect(auditLogger.logHoldCreation).toHaveBeenCalledWith({
        holdId: 'hold_123',
        accountId: 'account_123',
        amount: 10000,
        externalRef: 'order_123',
        serviceRef: 'DSH',
      });
      expect(logger.log).toHaveBeenCalledWith('Hold created', {
        holdId: 'hold_123',
        accountId: 'account_123',
        amount: 10000,
        externalRef: 'order_123',
      });
    });

    it('should throw BadRequestException when amount is zero or negative', async () => {
      const request = {
        accountId: 'account_123',
        amount: 0,
        externalRef: 'order_123',
        serviceRef: 'DSH',
      };

      await expect(service.createHold(request)).rejects.toThrow(BadRequestException);
      await expect(service.createHold(request)).rejects.toThrow('Hold amount must be positive');
    });

    it('should throw BadRequestException when account is not active', async () => {
      const request = {
        accountId: 'account_123',
        amount: 10000,
        externalRef: 'order_123',
        serviceRef: 'DSH',
      };

      const account = new AccountEntity();
      account.id = 'account_123';
      account.status = AccountStatus.SUSPENDED;

      accountService.getAccount.mockResolvedValue(account);

      await expect(service.createHold(request)).rejects.toThrow(BadRequestException);
      await expect(service.createHold(request)).rejects.toThrow('Account must be active');
    });

    it('should throw BadRequestException when active hold already exists', async () => {
      const request = {
        accountId: 'account_123',
        amount: 10000,
        externalRef: 'order_123',
        serviceRef: 'DSH',
      };

      const account = new AccountEntity();
      account.id = 'account_123';
      account.status = AccountStatus.ACTIVE;

      const existingHold = new HoldEntity();
      existingHold.id = 'hold_existing';
      existingHold.status = HoldStatus.ACTIVE;

      accountService.getAccount.mockResolvedValue(account);
      holdRepository.findByExternalRef.mockResolvedValue(existingHold);

      await expect(service.createHold(request)).rejects.toThrow(BadRequestException);
      await expect(service.createHold(request)).rejects.toThrow('Active hold already exists');
    });

    it('should handle hold with releaseRules and metadata', async () => {
      const request = {
        accountId: 'account_123',
        amount: 10000,
        currency: 'YER',
        externalRef: 'order_123',
        serviceRef: 'DSH',
        releaseRules: {
          release_days: 7,
          no_show_split: 50,
        },
        metadata: { orderId: 'order_123' },
      };

      const account = new AccountEntity();
      account.id = 'account_123';
      account.status = AccountStatus.ACTIVE;

      const createdHold = new HoldEntity();
      createdHold.id = 'hold_123';
      createdHold.account_id = 'account_123';
      createdHold.amount = 10000;
      createdHold.currency = 'YER';
      createdHold.external_ref = 'order_123';
      createdHold.service_ref = 'DSH';
      createdHold.status = HoldStatus.ACTIVE;
      createdHold.release_rules = request.releaseRules;
      createdHold.metadata = request.metadata;

      accountService.getAccount.mockResolvedValue(account);
      holdRepository.findByExternalRef.mockResolvedValue(null);
      holdRepository.create.mockResolvedValue(createdHold);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logHoldCreation.mockResolvedValue(undefined);

      const result = await service.createHold(request);

      expect(result).toEqual(createdHold);
      expect(holdRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          release_rules: request.releaseRules,
          metadata: request.metadata,
        }),
      );
    });
  });

  describe('releaseHold', () => {
    it('should release hold successfully to balance', async () => {
      const request = {
        holdId: 'hold_123',
        releaseToBalance: true,
      };

      const hold = new HoldEntity();
      hold.id = 'hold_123';
      hold.account_id = 'account_123';
      hold.amount = 10000;
      hold.currency = 'YER';
      hold.service_ref = 'DSH';
      hold.status = HoldStatus.ACTIVE;

      holdRepository.findOne.mockResolvedValue(hold);
      holdRepository.update.mockResolvedValue(hold);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logHoldRelease.mockResolvedValue(undefined);

      const result = await service.releaseHold(request);

      expect(result.status).toBe(HoldStatus.RELEASED);
      expect(holdRepository.findOne).toHaveBeenCalledWith('hold_123');
      expect(holdRepository.update).toHaveBeenCalledWith(
        expect.objectContaining({
          status: HoldStatus.RELEASED,
        }),
      );
      expect(ledgerEngine.post).toHaveBeenCalled();
      expect(auditLogger.logHoldRelease).toHaveBeenCalledWith({
        holdId: 'hold_123',
        accountId: 'account_123',
        amount: 10000,
      });
    });

    it('should release hold to target account', async () => {
      const request = {
        holdId: 'hold_123',
        releaseToBalance: false,
        targetAccountId: 'account_456',
        amount: 5000,
      };

      const hold = new HoldEntity();
      hold.id = 'hold_123';
      hold.account_id = 'account_123';
      hold.amount = 10000;
      hold.currency = 'YER';
      hold.service_ref = 'DSH';
      hold.status = HoldStatus.ACTIVE;

      holdRepository.findOne.mockResolvedValue(hold);
      holdRepository.update.mockResolvedValue(hold);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logHoldRelease.mockResolvedValue(undefined);

      const result = await service.releaseHold(request);

      expect(result.status).toBe(HoldStatus.RELEASED);
      expect(ledgerEngine.post).toHaveBeenCalledWith(
        expect.objectContaining({
          entries: expect.arrayContaining([
            expect.objectContaining({
              accountId: 'account_456',
              amount: 5000,
            }),
          ]),
        }),
      );
    });

    it('should throw NotFoundException when hold not found', async () => {
      const request = {
        holdId: 'non_existent',
      };

      holdRepository.findOne.mockResolvedValue(null);

      await expect(service.releaseHold(request)).rejects.toThrow(NotFoundException);
      await expect(service.releaseHold(request)).rejects.toThrow('Hold not found: non_existent');
    });

    it('should throw BadRequestException when hold is not active', async () => {
      const request = {
        holdId: 'hold_123',
      };

      const hold = new HoldEntity();
      hold.id = 'hold_123';
      hold.status = HoldStatus.RELEASED;

      holdRepository.findOne.mockResolvedValue(hold);

      await expect(service.releaseHold(request)).rejects.toThrow(BadRequestException);
      await expect(service.releaseHold(request)).rejects.toThrow('Hold is not active');
    });

    it('should throw BadRequestException when release amount exceeds hold amount', async () => {
      const request = {
        holdId: 'hold_123',
        amount: 20000,
      };

      const hold = new HoldEntity();
      hold.id = 'hold_123';
      hold.amount = 10000;
      hold.status = HoldStatus.ACTIVE;

      holdRepository.findOne.mockResolvedValue(hold);

      await expect(service.releaseHold(request)).rejects.toThrow(BadRequestException);
      await expect(service.releaseHold(request)).rejects.toThrow(
        'Release amount cannot exceed hold amount',
      );
    });
  });

  describe('captureHold', () => {
    it('should capture hold successfully', async () => {
      const holdId = 'hold_123';
      const userId = 'user_123';

      const hold = new HoldEntity();
      hold.id = 'hold_123';
      hold.account_id = 'account_123';
      hold.amount = 10000;
      hold.status = HoldStatus.ACTIVE;

      holdRepository.findOne.mockResolvedValue(hold);
      holdRepository.update.mockResolvedValue(hold);
      auditLogger.logHoldCapture.mockResolvedValue(undefined);

      const result = await service.captureHold(holdId, userId);

      expect(result.status).toBe(HoldStatus.CAPTURED);
      expect(holdRepository.findOne).toHaveBeenCalledWith(holdId);
      expect(holdRepository.update).toHaveBeenCalledWith(
        expect.objectContaining({
          status: HoldStatus.CAPTURED,
        }),
      );
      expect(auditLogger.logHoldCapture).toHaveBeenCalledWith({
        holdId,
        accountId: 'account_123',
        amount: 10000,
        userId,
      });
      expect(logger.log).toHaveBeenCalledWith('Hold captured', {
        holdId,
        accountId: 'account_123',
      });
    });

    it('should throw NotFoundException when hold not found', async () => {
      const holdId = 'non_existent';

      holdRepository.findOne.mockResolvedValue(null);

      await expect(service.captureHold(holdId)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when hold is not active', async () => {
      const holdId = 'hold_123';

      const hold = new HoldEntity();
      hold.id = 'hold_123';
      hold.status = HoldStatus.CAPTURED;

      holdRepository.findOne.mockResolvedValue(hold);

      await expect(service.captureHold(holdId)).rejects.toThrow(BadRequestException);
      await expect(service.captureHold(holdId)).rejects.toThrow('Hold is not active');
    });
  });
});
