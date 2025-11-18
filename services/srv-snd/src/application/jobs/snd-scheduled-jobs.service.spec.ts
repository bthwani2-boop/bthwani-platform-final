import { Test, TestingModule } from '@nestjs/testing';
import { SndScheduledJobsService } from './snd-scheduled-jobs.service';
import { SndRequestRepository } from '../../infrastructure/repositories/request.repository';
import { SndChatMessageRepository } from '../../infrastructure/repositories/chat-message.repository';
import { SndNotificationAdapter } from '../../infrastructure/adapters/notification.adapter';
import { SndAuditLogger } from '../services/audit-logger.service';
import { LoggerService } from '@core/services/logger.service';
import { SndRequestEntity, SndRequestStatus } from '../../infrastructure/entities/request.entity';

describe('SndScheduledJobsService', () => {
  let service: SndScheduledJobsService;
  let requestRepository: jest.Mocked<SndRequestRepository>;
  let chatMessageRepository: jest.Mocked<SndChatMessageRepository>;
  let notificationAdapter: jest.Mocked<SndNotificationAdapter>;
  let auditLogger: jest.Mocked<SndAuditLogger>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockRequestRepository = {
      find: jest.fn(),
      update: jest.fn(),
    };

    const mockChatMessageRepository = {
      find: jest.fn(),
      delete: jest.fn(),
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
        SndScheduledJobsService,
        {
          provide: SndRequestRepository,
          useValue: mockRequestRepository,
        },
        {
          provide: SndChatMessageRepository,
          useValue: mockChatMessageRepository,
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

    service = module.get<SndScheduledJobsService>(SndScheduledJobsService);
    requestRepository = module.get(SndRequestRepository);
    chatMessageRepository = module.get(SndChatMessageRepository);
    notificationAdapter = module.get(SndNotificationAdapter);
    auditLogger = module.get(SndAuditLogger);
    logger = module.get(LoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processExpiredRequests', () => {
    it('should cancel expired pending requests', async () => {
      const expiredRequest: Partial<SndRequestEntity> = {
        id: 'request-1',
        status: SndRequestStatus.PENDING,
        created_at: new Date(Date.now() - 49 * 60 * 60 * 1000), // 49 hours ago
      };

      requestRepository.find.mockResolvedValue([expiredRequest] as SndRequestEntity[]);
      requestRepository.update.mockResolvedValue(undefined);
      notificationAdapter.notifyStatusChange.mockResolvedValue(undefined);
      auditLogger.log.mockResolvedValue(undefined);

      await service.processExpiredRequests();

      expect(requestRepository.find).toHaveBeenCalled();
      expect(requestRepository.update).toHaveBeenCalled();
      expect(notificationAdapter.notifyStatusChange).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      requestRepository.find.mockRejectedValue(new Error('Database error'));

      await service.processExpiredRequests();

      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('cleanupChatMessages', () => {
    it('should delete old chat messages based on retention policy', async () => {
      const oldMessage = {
        id: 'message-1',
        created_at: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000), // 31 days ago
      };

      chatMessageRepository.find.mockResolvedValue([oldMessage] as any);
      chatMessageRepository.delete.mockResolvedValue(undefined);

      await service.cleanupChatMessages();

      expect(chatMessageRepository.find).toHaveBeenCalled();
      expect(chatMessageRepository.delete).toHaveBeenCalledWith('message-1');
    });

    it('should handle errors gracefully', async () => {
      chatMessageRepository.find.mockRejectedValue(new Error('Database error'));

      await service.cleanupChatMessages();

      expect(logger.error).toHaveBeenCalled();
    });
  });
});

