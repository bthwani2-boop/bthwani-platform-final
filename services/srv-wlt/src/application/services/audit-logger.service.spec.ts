import { Test, TestingModule } from '@nestjs/testing';
import { AuditLoggerService } from './audit-logger.service';
import { AuditLogRepository } from '../../infrastructure/repositories/audit-log.repository';
import { LoggerService } from '@core/services/logger.service';
import { AuditLogEntity } from '../../infrastructure/entities/audit-log.entity';

describe('AuditLoggerService', () => {
  let service: AuditLoggerService;
  let auditLogRepository: jest.Mocked<AuditLogRepository>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockAuditLogRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByEntity: jest.fn(),
      findByUser: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLoggerService,
        {
          provide: AuditLogRepository,
          useValue: mockAuditLogRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<AuditLoggerService>(AuditLoggerService);
    auditLogRepository = module.get(AuditLogRepository);
    logger = module.get(LoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('logAccountCreation', () => {
    it('should log account creation successfully', async () => {
      const params = {
        accountId: 'account_123',
        accountType: 'user',
        ownerId: 'user_123',
      };

      const createdLog = new AuditLogEntity();
      createdLog.id = 'log_123';
      createdLog.entity_type = 'account';
      createdLog.entity_id = params.accountId;
      createdLog.action = 'create';

      auditLogRepository.create.mockResolvedValue(createdLog);

      await service.logAccountCreation(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          entity_type: 'account',
          entity_id: params.accountId,
          action: 'create',
          after_state: expect.objectContaining({
            account_type: params.accountType,
            owner_id: params.ownerId,
          }),
        }),
      );
    });

    it('should log account creation with userId and traceId', async () => {
      const params = {
        accountId: 'account_456',
        accountType: 'partner',
        userId: 'admin_123',
        traceId: 'trace_123',
      };

      auditLogRepository.create.mockResolvedValue(new AuditLogEntity());

      await service.logAccountCreation(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: params.userId,
          trace_id: params.traceId,
        }),
      );
    });
  });

  describe('logTransfer', () => {
    it('should log transfer successfully', async () => {
      const params = {
        transactionRef: 'txn_123',
        fromAccountId: 'account_1',
        toAccountId: 'account_2',
        amount: 10000,
        currency: 'YER',
        serviceRef: 'DSH',
      };

      auditLogRepository.create.mockResolvedValue(new AuditLogEntity());

      await service.logTransfer(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          entity_type: 'transfer',
          entity_id: params.transactionRef,
          action: 'transfer',
          after_state: expect.objectContaining({
            from_account_id: params.fromAccountId,
            to_account_id: params.toAccountId,
            amount: params.amount,
            currency: params.currency,
            service_ref: params.serviceRef,
          }),
        }),
      );
    });
  });

  describe('logHoldCreation', () => {
    it('should log hold creation successfully', async () => {
      const params = {
        holdId: 'hold_123',
        accountId: 'account_123',
        amount: 10000,
        externalRef: 'order_123',
        serviceRef: 'DSH',
      };

      auditLogRepository.create.mockResolvedValue(new AuditLogEntity());

      await service.logHoldCreation(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          entity_type: 'hold',
          entity_id: params.holdId,
          action: 'create',
        }),
      );
    });
  });

  describe('logJournalPosting', () => {
    it('should log journal posting successfully', async () => {
      const params = {
        transactionRef: 'txn_123',
        entryCount: 2,
        debitSum: 10000,
        creditSum: 10000,
      };

      auditLogRepository.create.mockResolvedValue(new AuditLogEntity());

      await service.logJournalPosting(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          entity_type: 'journal',
          entity_id: params.transactionRef,
          action: 'post',
          after_state: expect.objectContaining({
            entry_count: params.entryCount,
            debit_sum: params.debitSum,
            credit_sum: params.creditSum,
          }),
        }),
      );
    });
  });

  describe('logProviderCharge', () => {
    it('should log provider charge successfully', async () => {
      const params = {
        transactionRef: 'txn_123',
        accountId: 'account_123',
        amount: 10000,
        provider: 'kuraimi_epay',
        serviceRef: 'DSH',
      };

      auditLogRepository.create.mockResolvedValue(new AuditLogEntity());

      await service.logProviderCharge(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          entity_type: 'provider_charge',
          entity_id: params.transactionRef,
          action: 'charge',
        }),
      );
    });
  });

  describe('logSettlementApproval', () => {
    it('should log first approval', async () => {
      const params = {
        batchId: 'batch_123',
        approverId: 'approver_1',
        isFirstApproval: true,
      };

      auditLogRepository.create.mockResolvedValue(new AuditLogEntity());

      await service.logSettlementApproval(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          entity_type: 'settlement',
          entity_id: params.batchId,
          action: 'approve_first',
          user_id: params.approverId,
        }),
      );
    });

    it('should log second approval', async () => {
      const params = {
        batchId: 'batch_123',
        approverId: 'approver_2',
        isFirstApproval: false,
      };

      auditLogRepository.create.mockResolvedValue(new AuditLogEntity());

      await service.logSettlementApproval(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'approve_second',
        }),
      );
    });
  });

  describe('logConfigUpdate', () => {
    it('should log config update', async () => {
      const params = {
        configId: 'config_123',
        key: 'VAR_TEST',
        scope: 'global',
        newValue: 'new_value',
        userId: 'user_123',
        previousValue: 'old_value',
      };

      auditLogRepository.create.mockResolvedValue(new AuditLogEntity());

      await service.logConfigUpdate(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          entity_type: 'config',
          entity_id: params.configId,
          action: 'update',
          before_state: { value: params.previousValue },
          after_state: expect.objectContaining({
            value: params.newValue,
          }),
        }),
      );
    });

    it('should log config preview', async () => {
      const params = {
        configId: 'config_123',
        key: 'VAR_TEST',
        scope: 'global',
        newValue: 'preview_value',
        userId: 'user_123',
        isPreview: true,
      };

      auditLogRepository.create.mockResolvedValue(new AuditLogEntity());

      await service.logConfigUpdate(params);

      expect(auditLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'preview',
        }),
      );
    });
  });
});

