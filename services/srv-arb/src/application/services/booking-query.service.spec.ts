import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { BookingQueryService } from './booking-query.service';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { BookingEntity, BookingStatus } from '../../infrastructure/entities/booking.entity';
import { ListBookingsDto } from '../../interfaces/dto/bookings/list-bookings.dto';

describe('BookingQueryService', () => {
  let service: BookingQueryService;
  let bookingRepository: jest.Mocked<BookingRepository>;

  const mockBooking: BookingEntity = {
    id: 'booking-1',
    offer_id: 'offer-1',
    customer_id: 'customer-1',
    partner_id: 'partner-1',
    status: BookingStatus.CONFIRMED,
    deposit_amount: { amount: '1000', currency: 'YER' },
    final_amount: { amount: '1000', currency: 'YER' },
    created_at: new Date(),
    updated_at: new Date(),
  } as BookingEntity;

  beforeEach(async () => {
    const mockBookingRepository = {
      findOne: jest.fn(),
      findByCustomer: jest.fn(),
      findByPartner: jest.fn(),
      findDisputed: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingQueryService,
        {
          provide: BookingRepository,
          useValue: mockBookingRepository,
        },
      ],
    }).compile();

    service = module.get<BookingQueryService>(BookingQueryService);
    bookingRepository = module.get(BookingRepository);
  });

  describe('findOne', () => {
    it('should return booking when found and user is customer', async () => {
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      const result = await service.findOne('booking-1', 'customer-1');

      expect(result).toEqual(mockBooking);
      expect(bookingRepository.findOne).toHaveBeenCalledWith('booking-1');
    });

    it('should return booking when found and user is partner', async () => {
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      const result = await service.findOne('booking-1', 'partner-1');

      expect(result).toEqual(mockBooking);
    });

    it('should return booking when found and user is admin', async () => {
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      const result = await service.findOne('booking-1', 'admin-1', 'admin');

      expect(result).toEqual(mockBooking);
    });

    it('should throw NotFoundException when booking not found', async () => {
      bookingRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('booking-1', 'customer-1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when user is not authorized', async () => {
      bookingRepository.findOne.mockResolvedValue(mockBooking);

      await expect(service.findOne('booking-1', 'other-user')).rejects.toThrow(BadRequestException);
    });
  });

  describe('findByCustomer', () => {
    it('should return bookings with pagination', async () => {
      const bookings = [mockBooking];
      bookingRepository.findByCustomer.mockResolvedValue(bookings);

      const query: ListBookingsDto = { limit: 20 };
      const result = await service.findByCustomer('customer-1', query);

      expect(result.items).toEqual(bookings);
      expect(bookingRepository.findByCustomer).toHaveBeenCalledWith('customer-1', {
        limit: 21,
      });
    });

    it('should return nextCursor when has more items', async () => {
      const bookings = [mockBooking, { ...mockBooking, id: 'booking-2' }];
      bookingRepository.findByCustomer.mockResolvedValue(bookings);

      const query: ListBookingsDto = { limit: 1 };
      const result = await service.findByCustomer('customer-1', query);

      expect(result.items).toHaveLength(1);
      expect(result.nextCursor).toBeDefined();
    });

    it('should filter by status', async () => {
      bookingRepository.findByCustomer.mockResolvedValue([]);

      const query: ListBookingsDto = { status: BookingStatus.CONFIRMED, limit: 20 };
      await service.findByCustomer('customer-1', query);

      expect(bookingRepository.findByCustomer).toHaveBeenCalledWith('customer-1', {
        status: BookingStatus.CONFIRMED,
        limit: 21,
      });
    });

    it('should use cursor for pagination', async () => {
      bookingRepository.findByCustomer.mockResolvedValue([]);

      const query: ListBookingsDto = { cursor: '2024-01-01T00:00:00Z', limit: 20 };
      await service.findByCustomer('customer-1', query);

      expect(bookingRepository.findByCustomer).toHaveBeenCalledWith('customer-1', {
        cursor: '2024-01-01T00:00:00Z',
        limit: 21,
      });
    });
  });

  describe('findByPartner', () => {
    it('should return bookings with pagination', async () => {
      const bookings = [mockBooking];
      bookingRepository.findByPartner.mockResolvedValue(bookings);

      const query: ListBookingsDto = { limit: 20 };
      const result = await service.findByPartner('partner-1', query);

      expect(result.items).toEqual(bookings);
      expect(bookingRepository.findByPartner).toHaveBeenCalledWith('partner-1', {
        limit: 21,
      });
    });

    it('should return nextCursor when has more items', async () => {
      const bookings = [mockBooking, { ...mockBooking, id: 'booking-2' }];
      bookingRepository.findByPartner.mockResolvedValue(bookings);

      const query: ListBookingsDto = { limit: 1 };
      const result = await service.findByPartner('partner-1', query);

      expect(result.items).toHaveLength(1);
      expect(result.nextCursor).toBeDefined();
    });
  });

  describe('findDisputes', () => {
    it('should return disputed bookings', async () => {
      const bookings = [mockBooking];
      bookingRepository.findDisputed.mockResolvedValue(bookings);

      const query: ListBookingsDto = { limit: 20 };
      const result = await service.findDisputes(query);

      expect(result.items).toEqual(bookings);
      expect(bookingRepository.findDisputed).toHaveBeenCalledWith({
        limit: 21,
      });
    });

    it('should support cursor pagination', async () => {
      bookingRepository.findDisputed.mockResolvedValue([]);

      const query: ListBookingsDto = { cursor: '2024-01-01T00:00:00Z', limit: 20 };
      await service.findDisputes(query);

      expect(bookingRepository.findDisputed).toHaveBeenCalledWith({
        cursor: '2024-01-01T00:00:00Z',
        limit: 21,
      });
    });
  });
});
