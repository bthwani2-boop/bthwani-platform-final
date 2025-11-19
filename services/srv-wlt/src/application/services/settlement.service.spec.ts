import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { SettlementService } from './settlement.service';
import { SettlementBatchRepository } from '../../infrastructure/repositories/settlement-batch.repository';
import { JournalEntryRepository } from '../../infrastructure/repositories/journal-entry.repository';
import { LedgerEngine } from './ledger-engine.service';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import {
  SettlementBatchEntity,
  BatchStatus,
} from '../../infrastructure/entities/settlement-batch.entity';

describe('SettlementService', () => {
  let service: SettlementService;
  let settlementBatchRepository: jest.Mocked<SettlementBatchRepository>;
  let journalEntryRepository: jest.Mocked<JournalEntryRepository>;
  let ledgerEngine: jest.Mocked<LedgerEngine>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockSettlementBatchRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      findByPartner: jest.fn(),
      findByStatus: jest.fn(),
    };

    const mockJournalEntryRepository = {
      computeBalance: jest.fn(),
      findByAccount: jest.fn(),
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
      logSettlementApproval: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SettlementService,
        {
          provide: SettlementBatchRepository,
          useValue: mockSettlementBatchRepository,
        },
        {
          provide: JournalEntryRepository,
          useValue: mockJournalEntryRepository,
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

    service = module.get<SettlementService>(SettlementService);
    settlementBatchRepository = module.get(SettlementBatchRepository);
    journalEntryRepository = module.get(JournalEntryRepository);
    ledgerEngine = module.get(LedgerEngine);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createBatch', () => {
    it('should create batch successfully', async () => {
      const request = {
        partnerId: 'partner_123',
        periodStart: new Date('2025-01-01'),
        periodEnd: new Date('2025-01-31'),
      };

      const createdBatch = new SettlementBatchEntity();
      createdBatch.id = 'batch_123';
      createdBatch.partner_id = 'partner_123';
      createdBatch.period_start = request.periodStart;
      createdBatch.period_end = request.periodEnd;
      createdBatch.status = BatchStatus.DRAFT;
      createdBatch.currency = 'YER';
      createdBatch.total_amount = 0;

      settlementBatchRepository.create.mockResolvedValue(createdBatch);

      const result = await service.createBatch(request);

      expect(result).toEqual(createdBatch);
      expect(settlementBatchRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          partner_id: 'partner_123',
          period_start: request.periodStart,
          period_end: request.periodEnd,
          status: BatchStatus.DRAFT,
          currency: 'YER',
          total_amount: 0,
        }),
      );
      expect(logger.log).toHaveBeenCalledWith('Settlement batch created', {
        batchId: 'batch_123',
        partnerId: 'partner_123',
        periodStart: request.periodStart.toISOString(),
        periodEnd: request.periodEnd.toISOString(),
      });
    });

    it('should create batch without partnerId', async () => {
      const request = {
        periodStart: new Date('2025-01-01'),
        periodEnd: new Date('2025-01-31'),
      };

      const createdBatch = new SettlementBatchEntity();
      createdBatch.id = 'batch_456';
      createdBatch.period_start = request.periodStart;
      createdBatch.period_end = request.periodEnd;
      createdBatch.status = BatchStatus.DRAFT;

      settlementBatchRepository.create.mockResolvedValue(createdBatch);

      const result = await service.createBatch(request);

      expect(result).toEqual(createdBatch);
      expect(settlementBatchRepository.create).toHaveBeenCalled();
    });

    it('should create batch with criteria and metadata', async () => {
      const request = {
        periodStart: new Date('2025-01-01'),
        periodEnd: new Date('2025-01-31'),
        criteria: {
          partner_ids: ['partner_1', 'partner_2'],
          service_refs: ['DSH'],
        },
        metadata: { note: 'Test batch' },
      };

      const createdBatch = new SettlementBatchEntity();
      createdBatch.id = 'batch_789';
      createdBatch.period_start = request.periodStart;
      createdBatch.period_end = request.periodEnd;
      createdBatch.status = BatchStatus.DRAFT;
      createdBatch.criteria = request.criteria;
      createdBatch.metadata = request.metadata;

      settlementBatchRepository.create.mockResolvedValue(createdBatch);

      const result = await service.createBatch(request);

      expect(result).toEqual(createdBatch);
      expect(settlementBatchRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          criteria: request.criteria,
          metadata: request.metadata,
        }),
      );
    });
  });

  describe('approveBatch', () => {
    it('should approve batch with first approval', async () => {
      const request = {
        batchId: 'batch_123',
        approverId: 'approver_1',
        isFirstApproval: true,
      };

      const batch = new SettlementBatchEntity();
      batch.id = 'batch_123';
      batch.status = BatchStatus.DRAFT;

      settlementBatchRepository.findOne.mockResolvedValue(batch);
      settlementBatchRepository.update.mockResolvedValue(batch);
      auditLogger.logSettlementApproval.mockResolvedValue(undefined);

      const result = await service.approveBatch(request);

      expect(result.status).toBe(BatchStatus.PENDING_APPROVAL);
      expect(result.first_approver_id).toBe('approver_1');
      expect(result.first_approved_at).toBeDefined();
      expect(settlementBatchRepository.update).toHaveBeenCalled();
      expect(auditLogger.logSettlementApproval).toHaveBeenCalledWith({
        batchId: 'batch_123',
        approverId: 'approver_1',
        isFirstApproval: true,
      });
    });

    it('should approve batch with second approval', async () => {
      const request = {
        batchId: 'batch_123',
        approverId: 'approver_2',
        isFirstApproval: false,
      };

      const batch = new SettlementBatchEntity();
      batch.id = 'batch_123';
      batch.status = BatchStatus.PENDING_APPROVAL;
      batch.first_approver_id = 'approver_1';

      settlementBatchRepository.findOne.mockResolvedValue(batch);
      settlementBatchRepository.update.mockResolvedValue(batch);
      auditLogger.logSettlementApproval.mockResolvedValue(undefined);

      const result = await service.approveBatch(request);

      expect(result.status).toBe(BatchStatus.APPROVED);
      expect(result.second_approver_id).toBe('approver_2');
      expect(result.second_approved_at).toBeDefined();
    });

    it('should throw NotFoundException when batch not found', async () => {
      const request = {
        batchId: 'non_existent',
        approverId: 'approver_1',
        isFirstApproval: true,
      };

      settlementBatchRepository.findOne.mockResolvedValue(null);

      await expect(service.approveBatch(request)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when batch is not in draft for first approval', async () => {
      const request = {
        batchId: 'batch_123',
        approverId: 'approver_1',
        isFirstApproval: true,
      };

      const batch = new SettlementBatchEntity();
      batch.id = 'batch_123';
      batch.status = BatchStatus.APPROVED;

      settlementBatchRepository.findOne.mockResolvedValue(batch);

      await expect(service.approveBatch(request)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when batch is not pending for second approval', async () => {
      const request = {
        batchId: 'batch_123',
        approverId: 'approver_2',
        isFirstApproval: false,
      };

      const batch = new SettlementBatchEntity();
      batch.id = 'batch_123';
      batch.status = BatchStatus.DRAFT;

      settlementBatchRepository.findOne.mockResolvedValue(batch);

      await expect(service.approveBatch(request)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when second approver is same as first', async () => {
      const request = {
        batchId: 'batch_123',
        approverId: 'approver_1',
        isFirstApproval: false,
      };

      const batch = new SettlementBatchEntity();
      batch.id = 'batch_123';
      batch.status = BatchStatus.PENDING_APPROVAL;
      batch.first_approver_id = 'approver_1';

      settlementBatchRepository.findOne.mockResolvedValue(batch);

      await expect(service.approveBatch(request)).rejects.toThrow(BadRequestException);
      await expect(service.approveBatch(request)).rejects.toThrow(
        'Second approver must be different',
      );
    });
  });

  describe('listBatches', () => {
    it('should list batches by partner', async () => {
      const batches = [
        {
          id: 'batch_1',
          partner_id: 'partner_123',
          status: BatchStatus.DRAFT,
          created_at: new Date('2025-01-01'),
        },
        {
          id: 'batch_2',
          partner_id: 'partner_123',
          status: BatchStatus.PENDING_APPROVAL,
          created_at: new Date('2025-01-02'),
        },
      ] as SettlementBatchEntity[];

      settlementBatchRepository.findByPartner.mockResolvedValue(batches);

      const result = await service.listBatches({
        partnerId: 'partner_123',
        limit: 50,
      });

      expect(result.items).toHaveLength(2);
      expect(settlementBatchRepository.findByPartner).toHaveBeenCalledWith(
        'partner_123',
        expect.objectContaining({
          limit: 51,
        }),
      );
    });

    it('should list batches by status', async () => {
      const batches = [
        {
          id: 'batch_1',
          status: BatchStatus.DRAFT,
          created_at: new Date('2025-01-01'),
        },
      ] as SettlementBatchEntity[];

      settlementBatchRepository.findByStatus.mockResolvedValue(batches);

      const result = await service.listBatches({
        status: BatchStatus.DRAFT,
        limit: 50,
      });

      expect(result.items).toHaveLength(1);
      expect(settlementBatchRepository.findByStatus).toHaveBeenCalledWith(
        BatchStatus.DRAFT,
        expect.objectContaining({
          limit: 51,
        }),
      );
    });

    it('should handle cursor pagination', async () => {
      const batches = Array.from({ length: 51 }, (_, i) => ({
        id: `batch_${i}`,
        status: BatchStatus.DRAFT,
        created_at: new Date(`2025-01-${String(i + 1).padStart(2, '0')}`),
      })) as SettlementBatchEntity[];

      settlementBatchRepository.findByStatus.mockResolvedValue(batches);

      const result = await service.listBatches({
        status: BatchStatus.DRAFT,
        cursor: '2025-01-01T00:00:00.000Z',
        limit: 50,
      });

      expect(result.items).toHaveLength(50);
      expect(result.nextCursor).toBeDefined();
    });
  });

  describe('getBatch', () => {
    it('should return batch when found', async () => {
      const batchId = 'batch_123';
      const batch = new SettlementBatchEntity();
      batch.id = batchId;
      batch.status = BatchStatus.DRAFT;

      settlementBatchRepository.findOne.mockResolvedValue(batch);

      const result = await service.getBatch(batchId);

      expect(result).toEqual(batch);
      expect(settlementBatchRepository.findOne).toHaveBeenCalledWith(batchId);
    });

    it('should throw NotFoundException when batch not found', async () => {
      const batchId = 'non_existent';

      settlementBatchRepository.findOne.mockResolvedValue(null);

      await expect(service.getBatch(batchId)).rejects.toThrow(NotFoundException);
    });
  });
});
