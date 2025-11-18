import {Test, TestingModule} from '@nestjs/testing';
import {
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import {BookingAmendmentService} from './booking-amendment.service';
import {BookingAmendmentRepository} from '../../infrastructure/repositories/booking-amendment.repository';
import {BookingRepository} from '../../infrastructure/repositories/booking.repository';
import {OfferRepository} from '../../infrastructure/repositories/offer.repository';
import {ArbNotificationAdapter} from '../../infrastructure/adapters/notification.adapter';
import {ArbAuditLogger} from './audit-logger.service';
import {EscrowEngineService} from './escrow-engine.service';
import {LoggerService} from '@core/services/logger.service';
import {
  BookingAmendmentEntity,
  AmendmentType,
  AmendmentStatus,
} from '../../infrastructure/entities/booking-amendment.entity';
import {BookingEntity, BookingStatus} from '../../infrastructure/entities/booking.entity';
import {OfferEntity, OfferStatus} from '../../infrastructure/entities/offer.entity';
import {CreateAmendmentDto} from '../../interfaces/dto/amendments/create-amendment.dto';

describe('BookingAmendmentService', () => {
  let service: BookingAmendmentService;
  let amendmentRepository: jest.Mocked<BookingAmendmentRepository>;
  let bookingRepository: jest.Mocked<BookingRepository>;
  let offerRepository: jest.Mocked<OfferRepository>;
  let notificationAdapter: jest.Mocked<ArbNotificationAdapter>;
  let auditLogger: jest.Mocked<ArbAuditLogger>;
  let escrowEngine: jest.Mocked<EscrowEngineService>;
  let logger: jest.Mocked<LoggerService>;

  const mockBooking: BookingEntity = {
    id: 'booking-1',
    offer_id: 'offer-1',
    customer_id: 'customer-1',
    partner_id: 'partner-1',
    status: BookingStatus.CONFIRMED,
    deposit_amount: {amount: '1000', currency: 'YER'},
    final_amount: {amount: '1000', currency: 'YER'},
    created_at: new Date(),
    updated_at: new Date(),
  } as BookingEntity;

  const mockOffer: OfferEntity = {
    id: 'offer-1',
    partner_id: 'partner-1',
    status: OfferStatus.ACTIVE,
    created_at: new Date(),
  } as OfferEntity;

  beforeEach(async () => {
    const mockAmendmentRepository = {
      findByIdempotencyKey: jest.fn(),
      findPendingByBooking: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findOne: jest.fn(),
      findByBooking: jest.fn(),
    };

    const mockBookingRepository = {
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockOfferRepository = {
      findOne: jest.fn(),
    };

    const mockNotificationAdapter = {
      notifyAmendmentCreated: jest.fn(),
      notifyAmendmentAccepted: jest.fn(),
      notifyAmendmentRejected: jest.fn(),
    };

    const mockAuditLogger = {
      log: jest.fn(),
    };

    const mockEscrowEngine = {
      refundEscrow: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingAmendmentService,
        {
          provide: BookingAmendmentRepository,
          useValue: mockAmendmentRepository,
        },
        {
          provide: BookingRepository,
          useValue: mockBookingRepository,
        },
        {
          provide: OfferRepository,
          useValue: mockOfferRepository,
        },
        {
          provide: ArbNotificationAdapter,
          useValue: mockNotificationAdapter,
        },
        {
          provide: ArbAuditLogger,
          useValue: mockAuditLogger,
        },
        {
          provide: EscrowEngineService,
          useValue: mockEscrowEngine,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<BookingAmendmentService>(BookingAmendmentService);
    amendmentRepository = module.get(BookingAmendmentRepository);
    bookingRepository = module.get(BookingRepository);
    offerRepository = module.get(OfferRepository);
    notificationAdapter = module.get(ArbNotificationAdapter);
    auditLogger = module.get(ArbAuditLogger);
    escrowEngine = module.get(EscrowEngineService);
    logger = module.get(LoggerService);
  });

  describe('createAmendment', () => {
    const createDto: CreateAmendmentDto = {
      type: AmendmentType.PRICE_QUOTE,
      price_change: {
        new_amount: {amount: '1200', currency: 'YER'},
        reason: 'Additional services',
      },
    };

    it('should return existing amendment if idempotency key exists', async () => {
      const existing = new BookingAmendmentEntity();
      existing.id = 'amendment-1';
      amendmentRepository.findByIdempotencyKey.mockResolvedValue(existing);

      const result = await service.createAmendment(
        'booking-1',
        'customer-1',
        createDto,
        'idempotency-key-1',
      );

      expect(result).toEqual(existing);
      expect(bookingRepository.findOne).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when booking not found', async () => {
      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      bookingRepository.findOne.mockResolvedValue(null);

      await expect(
        service.createAmendment('booking-1', 'customer-1', createDto, 'key-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user is not participant', async () => {
      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      await expect(
        service.createAmendment('booking-1', 'other-user', createDto, 'key-1'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException when booking status does not allow amendments', async () => {
      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      const cancelledBooking = {...mockBooking, status: BookingStatus.CANCELLED};
      bookingRepository.findOne.mockResolvedValue(cancelledBooking);

      await expect(
        service.createAmendment('booking-1', 'customer-1', createDto, 'key-1'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when pending amendment exists', async () => {
      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      bookingRepository.findOne.mockResolvedValue(mockBooking);
      amendmentRepository.findPendingByBooking.mockResolvedValue([
        new BookingAmendmentEntity(),
      ]);

      await expect(
        service.createAmendment('booking-1', 'customer-1', createDto, 'key-1'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should create price change amendment successfully', async () => {
      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      bookingRepository.findOne.mockResolvedValue(mockBooking);
      offerRepository.findOne.mockResolvedValue(mockOffer);
      amendmentRepository.findPendingByBooking.mockResolvedValue([]);

      const saved = new BookingAmendmentEntity();
      saved.id = 'amendment-1';
      saved.type = AmendmentType.PRICE_QUOTE;
      saved.status = AmendmentStatus.PENDING;
      amendmentRepository.create.mockResolvedValue(saved);

      const result = await service.createAmendment(
        'booking-1',
        'customer-1',
        createDto,
        'key-1',
      );

      expect(result).toEqual(saved);
      expect(amendmentRepository.create).toHaveBeenCalled();
      expect(notificationAdapter.notifyAmendmentCreated).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });

    it('should create schedule change amendment successfully', async () => {
      const scheduleDto: CreateAmendmentDto = {
        type: AmendmentType.SCHEDULE_CHANGE,
        schedule_change: {
          new_slot: '2024-12-25T10:00:00Z',
          reason: 'Reschedule request',
        },
      };

      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      bookingRepository.findOne.mockResolvedValue(mockBooking);
      offerRepository.findOne.mockResolvedValue(mockOffer);
      amendmentRepository.findPendingByBooking.mockResolvedValue([]);

      const saved = new BookingAmendmentEntity();
      saved.id = 'amendment-2';
      saved.type = AmendmentType.SCHEDULE_CHANGE;
      saved.status = AmendmentStatus.PENDING;
      amendmentRepository.create.mockResolvedValue(saved);

      const result = await service.createAmendment(
        'booking-1',
        'customer-1',
        scheduleDto,
        'key-2',
      );

      expect(result).toEqual(saved);
      expect(amendmentRepository.create).toHaveBeenCalled();
    });
  });

  describe('acceptAmendment', () => {
    it('should accept amendment successfully', async () => {
      const amendment = new BookingAmendmentEntity();
      amendment.id = 'amendment-1';
      amendment.booking_id = 'booking-1';
      amendment.initiator_id = 'customer-1';
      amendment.status = AmendmentStatus.PENDING;
      amendment.type = AmendmentType.PRICE_QUOTE;
      amendment.price_change = {
        old_amount: {amount: '1000', currency: 'YER'},
        new_amount: {amount: '1200', currency: 'YER'},
        reason: 'Additional services',
      };
      amendment.expired_at = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      amendmentRepository.findOne.mockResolvedValue(amendment);
      bookingRepository.findOne.mockResolvedValue(mockBooking);
      amendmentRepository.update.mockResolvedValue(amendment);
      bookingRepository.update.mockResolvedValue(mockBooking);

      const result = await service.acceptAmendment(
        'amendment-1',
        'partner-1',
        'key-1',
      );

      expect(result.status).toBe(AmendmentStatus.ACCEPTED);
      expect(amendmentRepository.update).toHaveBeenCalled();
      expect(bookingRepository.update).toHaveBeenCalled();
      expect(notificationAdapter.notifyAmendmentAccepted).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });

    it('should throw NotFoundException when amendment not found', async () => {
      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      amendmentRepository.findOne.mockResolvedValue(null);

      await expect(
        service.acceptAmendment('amendment-1', 'partner-1', 'key-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when amendment is not pending', async () => {
      const amendment = new BookingAmendmentEntity();
      amendment.status = AmendmentStatus.ACCEPTED;
      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      amendmentRepository.findOne.mockResolvedValue(amendment);

      await expect(
        service.acceptAmendment('amendment-1', 'partner-1', 'key-1'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when amendment expired', async () => {
      const amendment = new BookingAmendmentEntity();
      amendment.status = AmendmentStatus.PENDING;
      amendment.expired_at = new Date(Date.now() - 1000);
      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      amendmentRepository.findOne.mockResolvedValue(amendment);

      await expect(
        service.acceptAmendment('amendment-1', 'partner-1', 'key-1'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('rejectAmendment', () => {
    it('should reject amendment successfully', async () => {
      const amendment = new BookingAmendmentEntity();
      amendment.id = 'amendment-1';
      amendment.booking_id = 'booking-1';
      amendment.initiator_id = 'customer-1';
      amendment.status = AmendmentStatus.PENDING;

      amendmentRepository.findByIdempotencyKey.mockResolvedValue(null);
      amendmentRepository.findOne.mockResolvedValue(amendment);
      bookingRepository.findOne.mockResolvedValue(mockBooking);
      amendmentRepository.update.mockResolvedValue(amendment);

      const result = await service.rejectAmendment(
        'amendment-1',
        'partner-1',
        'key-1',
      );

      expect(result.status).toBe(AmendmentStatus.REJECTED);
      expect(amendmentRepository.update).toHaveBeenCalled();
      expect(notificationAdapter.notifyAmendmentRejected).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });
  });

  describe('getAmendments', () => {
    it('should return amendments for authorized user', async () => {
      const amendments = [new BookingAmendmentEntity()];
      bookingRepository.findOne.mockResolvedValue(mockBooking);
      amendmentRepository.findByBooking.mockResolvedValue(amendments);

      const result = await service.getAmendments('booking-1', 'customer-1');

      expect(result).toEqual(amendments);
      expect(amendmentRepository.findByBooking).toHaveBeenCalled();
    });

    it('should throw ForbiddenException when user is not participant', async () => {
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      await expect(
        service.getAmendments('booking-1', 'other-user'),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});

