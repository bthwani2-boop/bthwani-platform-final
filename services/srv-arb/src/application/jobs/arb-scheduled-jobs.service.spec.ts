import { Test, TestingModule } from '@nestjs/testing';
import { ArbScheduledJobsService } from './arb-scheduled-jobs.service';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { BookingChatMessageRepository } from '../../infrastructure/repositories/booking-chat-message.repository';
import { EscrowEngineService } from '../services/escrow-engine.service';
import { ArbNotificationAdapter } from '../../infrastructure/adapters/notification.adapter';
import { LoggerService } from '@core/services/logger.service';
import { ConfigService } from '@nestjs/config';
import {
  BookingEntity,
  BookingStatus,
  EscrowStatus,
} from '../../infrastructure/entities/booking.entity';

describe('ArbScheduledJobsService', () => {
  let service: ArbScheduledJobsService;
  let bookingRepository: jest.Mocked<BookingRepository>;
  let chatMessageRepository: jest.Mocked<BookingChatMessageRepository>;
  let escrowEngine: jest.Mocked<EscrowEngineService>;
  let notificationAdapter: jest.Mocked<ArbNotificationAdapter>;
  let logger: jest.Mocked<LoggerService>;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(async () => {
    const mockBookingRepository = {
      find: jest.fn(),
      update: jest.fn(),
    };

    const mockChatMessageRepository = {
      find: jest.fn(),
      delete: jest.fn(),
    };

    const mockEscrowEngine = {
      refundEscrow: jest.fn(),
      releaseEscrow: jest.fn(),
    };

    const mockNotificationAdapter = {
      notifyEscrowRefunded: jest.fn(),
      notifyBookingStatusChange: jest.fn(),
      notifyEscrowReleased: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };

    const mockConfigService = {
      get: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArbScheduledJobsService,
        {
          provide: BookingRepository,
          useValue: mockBookingRepository,
        },
        {
          provide: BookingChatMessageRepository,
          useValue: mockChatMessageRepository,
        },
        {
          provide: EscrowEngineService,
          useValue: mockEscrowEngine,
        },
        {
          provide: ArbNotificationAdapter,
          useValue: mockNotificationAdapter,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<ArbScheduledJobsService>(ArbScheduledJobsService);
    bookingRepository = module.get(BookingRepository);
    chatMessageRepository = module.get(BookingChatMessageRepository);
    escrowEngine = module.get(EscrowEngineService);
    notificationAdapter = module.get(ArbNotificationAdapter);
    logger = module.get(LoggerService);
    configService = module.get(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processEscrowTimeout', () => {
    it('should process expired bookings and refund escrow', async () => {
      const expiredBooking: Partial<BookingEntity> = {
        id: 'booking-1',
        customer_id: 'customer-1',
        partner_id: 'partner-1',
        status: BookingStatus.PENDING,
        escrow_status: EscrowStatus.HOLD,
        created_at: new Date(Date.now() - 25 * 60 * 60 * 1000), // 25 hours ago
        deposit_amount: { amount: '1000', currency: 'YER' },
        metadata: {},
      };

      bookingRepository.find.mockResolvedValue([expiredBooking] as BookingEntity[]);
      escrowEngine.refundEscrow.mockResolvedValue(Promise.resolve());
      bookingRepository.update.mockResolvedValue(expiredBooking);
      notificationAdapter.notifyEscrowRefunded.mockResolvedValue(undefined);
      notificationAdapter.notifyBookingStatusChange.mockResolvedValue(undefined);

      await service.processEscrowTimeout();

      expect(bookingRepository.find).toHaveBeenCalled();
      expect(escrowEngine.refundEscrow).toHaveBeenCalled();
      expect(bookingRepository.update).toHaveBeenCalled();
      expect(notificationAdapter.notifyEscrowRefunded).toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      bookingRepository.find.mockRejectedValue(new Error('Database error'));

      await service.processEscrowTimeout();

      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('processReleaseDays', () => {
    it('should release escrow for completed bookings after release days', async () => {
      const completedBooking: Partial<BookingEntity> = {
        id: 'booking-1',
        customer_id: 'customer-1',
        status: BookingStatus.COMPLETED,
        escrow_status: EscrowStatus.HOLD,
        completed_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
        deposit_amount: { amount: '1000', currency: 'YER' },
        metadata: { release_days: 3 },
      };

      bookingRepository.find.mockResolvedValue([completedBooking] as BookingEntity[]);
      escrowEngine.releaseEscrow.mockResolvedValue(Promise.resolve());
      bookingRepository.update.mockResolvedValue(completedBooking);
      notificationAdapter.notifyEscrowReleased.mockResolvedValue(undefined);

      await service.processReleaseDays();

      expect(escrowEngine.releaseEscrow).toHaveBeenCalled();
      expect(bookingRepository.update).toHaveBeenCalled();
      expect(notificationAdapter.notifyEscrowReleased).toHaveBeenCalled();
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
  });

  describe('expireAmendments', () => {
    it('should log amendment expiration job', async () => {
      await service.expireAmendments();

      expect(logger.log).toHaveBeenCalledWith('Starting amendment expiration job');
      expect(logger.log).toHaveBeenCalledWith('Amendment expiration job completed (placeholder)');
    });
  });
});
