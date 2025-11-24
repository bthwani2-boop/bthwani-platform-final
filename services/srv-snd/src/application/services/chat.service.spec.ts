import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { SndChatService } from './chat.service';
import { SndChatMessageRepository } from '../repositories/chat-message.repository';
import { SndRequestRepository } from '../repositories/request.repository';
import { SndNotificationAdapter } from '../adapters/notification.adapter';
import { LoggerService } from '@core/services/logger.service';
import { SndChatMessageEntity, SndChatMessageDirection } from '../../infrastructure/entities/chat-message.entity';
import { SndRequestEntity, SndRequestType, SndRequestStatus } from '../../infrastructure/entities/request.entity';
import { CreateChatMessageDto } from '../dto/chat/create-message.dto';
import { ListChatMessagesDto } from '../dto/chat/list-messages.dto';

describe('SndChatService', () => {
  let service: SndChatService;
  let chatMessageRepository: jest.Mocked<SndChatMessageRepository>;
  let requestRepository: jest.Mocked<SndRequestRepository>;
  let notificationAdapter: jest.Mocked<SndNotificationAdapter>;
  let logger: jest.Mocked<LoggerService>;

  const mockRequest: SndRequestEntity = {
    id: 'request-1',
    requester_id: 'requester-1',
    assigned_provider_id: 'provider-1',
    type: SndRequestType.SPECIALIZED,
    status: SndRequestStatus.IN_PROGRESS,
    created_at: new Date(),
  } as SndRequestEntity;

  beforeEach(async () => {
    process.env.VAR_SND_CHAT_ENCRYPTION_KEY =
      '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

    const mockChatMessageRepository = {
      findByIdempotencyKey: jest.fn(),
      findByParticipants: jest.fn(),
      create: jest.fn(),
    };

    const mockRequestRepository = {
      findOne: jest.fn(),
    };

    const mockNotificationAdapter = {
      notifyNewMessage: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SndChatService,
        {
          provide: SndChatMessageRepository,
          useValue: mockChatMessageRepository,
        },
        {
          provide: SndRequestRepository,
          useValue: mockRequestRepository,
        },
        {
          provide: SndNotificationAdapter,
          useValue: mockNotificationAdapter,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<SndChatService>(SndChatService);
    chatMessageRepository = module.get(SndChatMessageRepository);
    requestRepository = module.get(SndRequestRepository);
    notificationAdapter = module.get(SndNotificationAdapter);
    logger = module.get(LoggerService);
  });

  describe('getMessages', () => {
    it('should return messages for requester', async () => {
      requestRepository.findOne.mockResolvedValue(mockRequest);

      const mockMessage = new SndChatMessageEntity();
      mockMessage.id = 'msg-1';
      mockMessage.body_encrypted = JSON.stringify({
        iv: 'test',
        encrypted: 'test',
        authTag: 'test',
      });
      chatMessageRepository.findByParticipants.mockResolvedValue([mockMessage]);

      const query: ListChatMessagesDto = { limit: 50 };
      const result = await service.getMessages('request-1', 'requester-1', query);

      expect(result.items).toBeDefined();
      expect(chatMessageRepository.findByParticipants).toHaveBeenCalled();
    });

    it('should throw NotFoundException when request not found', async () => {
      requestRepository.findOne.mockResolvedValue(null);

      const query: ListChatMessagesDto = { limit: 50 };
      await expect(service.getMessages('request-1', 'requester-1', query)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when user is not authorized', async () => {
      requestRepository.findOne.mockResolvedValue(mockRequest);

      const query: ListChatMessagesDto = { limit: 50 };
      await expect(service.getMessages('request-1', 'other-user', query)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('createMessage', () => {
    const createDto: CreateChatMessageDto = {
      body: 'Test message',
      is_urgent: false,
    };

    it('should return existing message if idempotency key exists', async () => {
      const existing = new SndChatMessageEntity();
      existing.id = 'msg-1';
      existing.body_encrypted = JSON.stringify({
        iv: 'test',
        encrypted: 'test',
        authTag: 'test',
      });
      chatMessageRepository.findByIdempotencyKey.mockResolvedValue(existing);

      const result = await service.createMessage(
        'request-1',
        'requester-1',
        createDto,
        'idempotency-key-1',
      );

      expect(result).toBeDefined();
      expect(requestRepository.findOne).not.toHaveBeenCalled();
    });

    it('should create message successfully', async () => {
      chatMessageRepository.findByIdempotencyKey.mockResolvedValue(null);
      requestRepository.findOne.mockResolvedValue(mockRequest);

      const saved = new SndChatMessageEntity();
      saved.id = 'msg-1';
      saved.body_encrypted = JSON.stringify({
        iv: 'test',
        encrypted: 'test',
        authTag: 'test',
      });
      saved.direction = SndChatMessageDirection.REQUESTER_TO_PROVIDER;
      chatMessageRepository.create.mockResolvedValue(saved);

      const result = await service.createMessage('request-1', 'requester-1', createDto, 'key-1');

      expect(result).toBeDefined();
      expect(chatMessageRepository.create).toHaveBeenCalled();
      expect(notificationAdapter.notifyNewMessage).toHaveBeenCalled();
    });
  });
});
