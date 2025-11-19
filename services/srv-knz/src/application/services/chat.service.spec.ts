import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatMessageRepository } from '../repositories/chat-message.repository';
import { KnzOrderRepository } from '../repositories/knz-order.repository';
import { ChatMessageEntity } from '../entities/chat-message.entity';
import { KnzOrderEntity, KnzOrderStatus } from '../entities/knz-order.entity';
import { CreateMessageDto } from '../dto/chat/create-message.dto';
import { ListMessagesDto } from '../dto/chat/list-messages.dto';

describe('ChatService', () => {
  let service: ChatService;
  let chatMessageRepository: jest.Mocked<ChatMessageRepository>;
  let orderRepository: jest.Mocked<KnzOrderRepository>;

  const mockOrder: KnzOrderEntity = {
    id: 'order-1',
    buyer_id: 'buyer-1',
    seller_id: 'seller-1',
    status: KnzOrderStatus.PENDING,
    created_at: new Date(),
  } as KnzOrderEntity;

  beforeEach(async () => {
    process.env.VAR_KNZ_CHAT_ENCRYPTION_KEY =
      '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

    const mockChatMessageRepository = {
      findByIdempotencyKey: jest.fn(),
      findByOrder: jest.fn(),
      create: jest.fn(),
    };

    const mockOrderRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        {
          provide: ChatMessageRepository,
          useValue: mockChatMessageRepository,
        },
        {
          provide: KnzOrderRepository,
          useValue: mockOrderRepository,
        },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
    chatMessageRepository = module.get(ChatMessageRepository);
    orderRepository = module.get(KnzOrderRepository);
  });

  describe('getMessages', () => {
    it('should return messages for authorized user', async () => {
      orderRepository.findOne.mockResolvedValue(mockOrder);

      const mockMessage = new ChatMessageEntity();
      mockMessage.id = 'msg-1';
      mockMessage.body_encrypted = JSON.stringify({
        iv: 'test',
        encrypted: 'test',
        authTag: 'test',
      });
      chatMessageRepository.findByOrder.mockResolvedValue([mockMessage]);

      const query: ListMessagesDto = { limit: 50 };
      const result = await service.getMessages('order-1', 'buyer-1', query);

      expect(result.items).toBeDefined();
      expect(chatMessageRepository.findByOrder).toHaveBeenCalled();
    });

    it('should throw NotFoundException when order not found', async () => {
      orderRepository.findOne.mockResolvedValue(null);

      const query: ListMessagesDto = { limit: 50 };
      await expect(service.getMessages('order-1', 'buyer-1', query)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when user is not authorized', async () => {
      orderRepository.findOne.mockResolvedValue(mockOrder);

      const query: ListMessagesDto = { limit: 50 };
      await expect(service.getMessages('order-1', 'other-user', query)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('createMessage', () => {
    const createDto: CreateMessageDto = {
      body: 'Test message',
      is_urgent: false,
    };

    it('should create message successfully', async () => {
      chatMessageRepository.findByIdempotencyKey.mockResolvedValue(null);
      orderRepository.findOne.mockResolvedValue(mockOrder);

      const saved = new ChatMessageEntity();
      saved.id = 'msg-1';
      saved.body_encrypted = JSON.stringify({
        iv: 'test',
        encrypted: 'test',
        authTag: 'test',
      });
      chatMessageRepository.create.mockResolvedValue(saved);

      const result = await service.createMessage('order-1', 'buyer-1', createDto, 'key-1');

      expect(result).toBeDefined();
      expect(chatMessageRepository.create).toHaveBeenCalled();
    });
  });
});
