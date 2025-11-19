import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { SndCompletionService } from './completion.service';
import { SndRequestRepository } from '../../infrastructure/repositories/request.repository';
import { SndNotificationAdapter } from '../../infrastructure/adapters/notification.adapter';
import { SndAuditLogger } from './audit-logger.service';
import { LoggerService } from '@core/services/logger.service';
import { SndRequestEntity, SndRequestStatus } from '../../infrastructure/entities/request.entity';

describe('SndCompletionService', () => {
  let service: SndCompletionService;
  let requestRepository: jest.Mocked<SndRequestRepository>;
  let notificationAdapter: jest.Mocked<SndNotificationAdapter>;
  let auditLogger: jest.Mocked<SndAuditLogger>;
  let logger: jest.Mocked<LoggerService>;

  const mockRequest: SndRequestEntity = {
    id: 'request-1',
    requester_id: 'requester-1',
    assigned_provider_id: 'provider-1',
    status: SndRequestStatus.IN_PROGRESS,
    in_progress_at: new Date(),
    created_at: new Date(),
  } as SndRequestEntity;

  beforeEach(async () => {
    const mockRequestRepository = {
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockNotificationAdapter = {
      notifyStatusChange: jest.fn(),
    };

    const mockAuditLogger = {
      log: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SndCompletionService,
        {
          provide: SndRequestRepository,
          useValue: mockRequestRepository,
        },
        {
          provide: SndNotificationAdapter,
          useValue: mockNotificationAdapter,
        },
        {
          provide: SndAuditLogger,
          useValue: mockAuditLogger,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<SndCompletionService>(SndCompletionService);
    requestRepository = module.get(SndRequestRepository);
    notificationAdapter = module.get(SndNotificationAdapter);
    auditLogger = module.get(SndAuditLogger);
    logger = module.get(LoggerService);
  });

  describe('completeByProvider', () => {
    it('should complete request successfully', async () => {
      requestRepository.findOne.mockResolvedValue(mockRequest);
      const updated = { ...mockRequest, status: SndRequestStatus.COMPLETED };
      requestRepository.update.mockResolvedValue(updated);

      const result = await service.completeByProvider('request-1', 'provider-1');

      expect(result.status).toBe(SndRequestStatus.COMPLETED);
      expect(requestRepository.update).toHaveBeenCalled();
      expect(notificationAdapter.notifyStatusChange).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });

    it('should throw NotFoundException when request not found', async () => {
      requestRepository.findOne.mockResolvedValue(null);

      await expect(service.completeByProvider('request-1', 'provider-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when provider is not assigned', async () => {
      requestRepository.findOne.mockResolvedValue(mockRequest);

      await expect(service.completeByProvider('request-1', 'other-provider')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw BadRequestException when status is invalid', async () => {
      const cancelledRequest = { ...mockRequest, status: SndRequestStatus.CANCELLED };
      requestRepository.findOne.mockResolvedValue(cancelledRequest);

      await expect(service.completeByProvider('request-1', 'provider-1')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('completeByRequester', () => {
    it('should complete request successfully', async () => {
      requestRepository.findOne.mockResolvedValue(mockRequest);
      const updated = { ...mockRequest, status: SndRequestStatus.COMPLETED };
      requestRepository.update.mockResolvedValue(updated);

      const result = await service.completeByRequester('request-1', 'requester-1');

      expect(result.status).toBe(SndRequestStatus.COMPLETED);
      expect(requestRepository.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when request not found', async () => {
      requestRepository.findOne.mockResolvedValue(null);

      await expect(service.completeByRequester('request-1', 'requester-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
