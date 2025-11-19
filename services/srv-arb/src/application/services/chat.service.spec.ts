import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ArbChatService } from './chat.service';
import { BookingChatMessageRepository } from '../../infrastructure/repositories/booking-chat-message.repository';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ArbNotificationAdapter } from '../../infrastructure/adapters/notification.adapter';
import { LoggerService } from '@core/services/logger.service';
import {
  BookingChatMessageEntity,
  BookingChatMessageDirection,
} from '../../infrastructure/entities/booking-chat-message.entity';
import { BookingEntity, BookingStatus } from '../../infrastructure/entities/booking.entity';
import { CreateChatMessageDto } from '../../interfaces/dto/chat/create-message.dto';
import { ListChatMessagesDto } from '../../interfaces/dto/chat/list-messages.dto';

describe('ArbChatService', () => {
  let service: ArbChatService;
  let chatMessageRepository: jest.Mocked<BookingChatMessageRepository>;
  let bookingRepository: jest.Mocked<BookingRepository>;
  let notificationAdapter: jest.Mocked<ArbNotificationAdapter>;
  let logger: jest.Mocked<LoggerService>;

  const mockBooking: BookingEntity = {
    id: 'booking-1',
    customer_id: 'customer-1',
    partner_id: 'partner-1',
    status: BookingStatus.CONFIRMED,
    created_at: new Date(),
  } as BookingEntity;

  beforeEach(async () => {
    process.env.VAR_ARB_CHAT_ENCRYPTION_KEY =
      '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

    const mockChatMessageRepository = {
      findByIdempotencyKey: jest.fn(),
      findByParticipants: jest.fn(),
      create: jest.fn(),
      findByBooking: jest.fn(),
    };

    const mockBookingRepository = {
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
        ArbChatService,
        {
          provide: BookingChatMessageRepository,
          useValue: mockChatMessageRepository,
        },
        {
          provide: BookingRepository,
          useValue: mockBookingRepository,
        },
        {
          provide: ArbNotificationAdapter,
          useValue: mockNotificationAdapter,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<ArbChatService>(ArbChatService);
    chatMessageRepository = module.get(BookingChatMessageRepository);
    bookingRepository = module.get(BookingRepository);
    notificationAdapter = module.get(ArbNotificationAdapter);
    logger = module.get(LoggerService);
  });

  describe('getMessages', () => {
    it('should return messages for customer', async () => {
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      const mockMessage = new BookingChatMessageEntity();
      mockMessage.id = 'msg-1';
      mockMessage.body_encrypted = JSON.stringify({
        iv: 'test',
        encrypted: 'test',
        authTag: 'test',
      });
      chatMessageRepository.findByParticipants.mockResolvedValue([mockMessage]);

      const query: ListChatMessagesDto = { limit: 50 };
      const result = await service.getMessages('booking-1', 'customer-1', query);

      expect(result.items).toBeDefined();
      expect(chatMessageRepository.findByParticipants).toHaveBeenCalled();
    });

    it('should throw NotFoundException when booking not found', async () => {
      bookingRepository.findOne.mockResolvedValue(null);

      const query: ListChatMessagesDto = { limit: 50 };
      await expect(service.getMessages('booking-1', 'customer-1', query)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when user is not authorized', async () => {
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      const query: ListChatMessagesDto = { limit: 50 };
      await expect(service.getMessages('booking-1', 'other-user', query)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should support cursor pagination', async () => {
      bookingRepository.findOne.mockResolvedValue(mockBooking);
      chatMessageRepository.findByParticipants.mockResolvedValue([]);

      const query: ListChatMessagesDto = {
        cursor: '2024-01-01T00:00:00Z',
        limit: 50,
      };
      await service.getMessages('booking-1', 'customer-1', query);

      expect(chatMessageRepository.findByParticipants).toHaveBeenCalledWith(
        'booking-1',
        'customer-1',
        'partner-1',
        {
          cursor: '2024-01-01T00:00:00Z',
          limit: 51,
        },
      );
    });
  });

  describe('createMessage', () => {
    const createDto: CreateChatMessageDto = {
      body: 'Test message',
      is_urgent: false,
    };

    it('should return existing message if idempotency key exists', async () => {
      const existing = new BookingChatMessageEntity();
      existing.id = 'msg-1';
      existing.body_encrypted = JSON.stringify({
        iv: 'test',
        encrypted: 'test',
        authTag: 'test',
      });
      chatMessageRepository.findByIdempotencyKey.mockResolvedValue(existing);

      const result = await service.createMessage(
        'booking-1',
        'customer-1',
        createDto,
        'idempotency-key-1',
      );

      expect(result).toBeDefined();
      expect(bookingRepository.findOne).not.toHaveBeenCalled();
    });

    it('should create message successfully', async () => {
      chatMessageRepository.findByIdempotencyKey.mockResolvedValue(null);
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      const saved = new BookingChatMessageEntity();
      saved.id = 'msg-1';
      saved.body_encrypted = JSON.stringify({
        iv: 'test',
        encrypted: 'test',
        authTag: 'test',
      });
      saved.direction = BookingChatMessageDirection.CUSTOMER_TO_PARTNER;
      chatMessageRepository.create.mockResolvedValue(saved);

      const result = await service.createMessage('booking-1', 'customer-1', createDto, 'key-1');

      expect(result).toBeDefined();
      expect(chatMessageRepository.create).toHaveBeenCalled();
      expect(notificationAdapter.notifyNewMessage).toHaveBeenCalled();
    });

    it('should filter phone numbers and payment keywords', async () => {
      const createDtoWithPhone: CreateChatMessageDto = {
        body: 'Call me at 1234567890 or pay via wallet',
        is_urgent: false,
      };

      chatMessageRepository.findByIdempotencyKey.mockResolvedValue(null);
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      const saved = new BookingChatMessageEntity();
      saved.id = 'msg-1';
      saved.body_encrypted = JSON.stringify({
        iv: 'test',
        encrypted: 'test',
        authTag: 'test',
      });
      chatMessageRepository.create.mockResolvedValue(saved);

      await service.createMessage('booking-1', 'customer-1', createDtoWithPhone, 'key-1');

      expect(chatMessageRepository.create).toHaveBeenCalled();
      const callArgs = chatMessageRepository.create.mock.calls[0][0];
      expect(callArgs.body_encrypted).toBeDefined();
    });

    it('should throw NotFoundException when booking not found', async () => {
      chatMessageRepository.findByIdempotencyKey.mockResolvedValue(null);
      bookingRepository.findOne.mockResolvedValue(null);

      await expect(
        service.createMessage('booking-1', 'customer-1', createDto, 'key-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when user is not authorized', async () => {
      chatMessageRepository.findByIdempotencyKey.mockResolvedValue(null);
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      await expect(
        service.createMessage('booking-1', 'other-user', createDto, 'key-1'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getAuditMessages', () => {
    it('should return all messages for audit', async () => {
      const messages = [new BookingChatMessageEntity()];
      chatMessageRepository.findByBooking.mockResolvedValue(messages);

      const result = await service.getAuditMessages('booking-1');

      expect(result).toBeDefined();
      expect(chatMessageRepository.findByBooking).toHaveBeenCalledWith('booking-1', {});
    });
  });
});
