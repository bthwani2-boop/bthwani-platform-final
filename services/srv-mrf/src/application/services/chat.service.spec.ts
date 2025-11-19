import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ChatService } from './chat.service';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { ChatMessageRepository } from '../../infrastructure/repositories/chat-message.repository';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { LoggerService } from '@core/services/logger.service';
import { MrfNotificationAdapter } from '../../infrastructure/adapters/mrf-notification.adapter';
import { MrfAuditLogger } from './mrf-audit-logger.service';
import { ChatMessageEntity } from '../../infrastructure/entities/chat-message.entity';
import { MatchEntity, MatchStatus } from '../../infrastructure/entities/match.entity';
import { ReportEntity, ReportType } from '../../infrastructure/entities/report.entity';
import { CreateMessageDto } from '../../interfaces/dto/chat/create-message.dto';

describe('ChatService', () => {
  let service: ChatService;
  let matchRepository: jest.Mocked<MatchRepository>;
  let chatMessageRepository: jest.Mocked<ChatMessageRepository>;
  let reportRepository: jest.Mocked<ReportRepository>;
  let logger: jest.Mocked<LoggerService>;
  let notificationAdapter: jest.Mocked<MrfNotificationAdapter>;
  let auditLogger: jest.Mocked<MrfAuditLogger>;

  const mockMatch: MatchEntity = {
    id: 'match-1',
    lost_report_id: 'lost-1',
    found_report_id: 'found-1',
    status: MatchStatus.PENDING,
  } as MatchEntity;

  beforeEach(async () => {
    process.env.VAR_MRF_CHAT_ENCRYPTION_KEY =
      '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

    const mockMatchRepository = {
      findOne: jest.fn(),
    };

    const mockChatMessageRepository = {
      create: jest.fn(),
      findByMatch: jest.fn(),
    };

    const mockReportRepository = {
      findOne: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
    };

    const mockNotificationAdapter = {
      notifyNewMessage: jest.fn(),
    };

    const mockAuditLogger = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        {
          provide: MatchRepository,
          useValue: mockMatchRepository,
        },
        {
          provide: ChatMessageRepository,
          useValue: mockChatMessageRepository,
        },
        {
          provide: ReportRepository,
          useValue: mockReportRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
        {
          provide: MrfNotificationAdapter,
          useValue: mockNotificationAdapter,
        },
        {
          provide: MrfAuditLogger,
          useValue: mockAuditLogger,
        },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
    matchRepository = module.get(MatchRepository);
    chatMessageRepository = module.get(ChatMessageRepository);
    reportRepository = module.get(ReportRepository);
    logger = module.get(LoggerService);
    notificationAdapter = module.get(MrfNotificationAdapter);
    auditLogger = module.get(MrfAuditLogger);
  });

  describe('sendMessage', () => {
    const createDto: CreateMessageDto = {
      content: 'Test message',
    };

    it('should throw NotFoundException when match not found', async () => {
      matchRepository.findOne.mockResolvedValue(null);

      await expect(service.sendMessage('match-1', 'user-1', createDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should send message successfully', async () => {
      matchRepository.findOne.mockResolvedValue(mockMatch);

      const lostReport: ReportEntity = {
        id: 'lost-1',
        user_id: 'user-1',
        type: ReportType.LOST,
      } as ReportEntity;

      const foundReport: ReportEntity = {
        id: 'found-1',
        user_id: 'user-2',
        type: ReportType.FOUND,
      } as ReportEntity;

      reportRepository.findOne.mockResolvedValueOnce(lostReport).mockResolvedValueOnce(foundReport);

      const saved = new ChatMessageEntity();
      saved.id = 'msg-1';
      chatMessageRepository.create.mockResolvedValue(saved);

      const result = await service.sendMessage('match-1', 'user-1', createDto);

      expect(result).toEqual(saved);
      expect(chatMessageRepository.create).toHaveBeenCalled();
      expect(notificationAdapter.notifyNewMessage).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });
  });
});
