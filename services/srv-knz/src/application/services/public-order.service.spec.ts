import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PublicOrderService } from './public-order.service';
import { KnzOrderRepository } from '../repositories/knz-order.repository';
import { ListingRepository } from '../repositories/listing.repository';
import { FeeProfileRepository } from '../repositories/fee-profile.repository';
import { WalletBridgeService } from './wallet-bridge.service';
import { DlsBridgeService } from './dls-bridge.service';
import { FeesAdminService } from './fees-admin.service';
import { LoggerService } from '@core/services/logger.service';
import { KnzOrderEntity, KnzOrderStatus } from '../entities/knz-order.entity';
import { ListingEntity, ListingStatus } from '../entities/listing.entity';
import { CreateKnzOrderDto } from '../dto/public/create-order.dto';

describe('PublicOrderService', () => {
  let service: PublicOrderService;
  let orderRepository: jest.Mocked<KnzOrderRepository>;
  let listingRepository: jest.Mocked<ListingRepository>;
  let feeProfileRepository: jest.Mocked<FeeProfileRepository>;
  let walletBridge: jest.Mocked<WalletBridgeService>;
  let dlsBridge: jest.Mocked<DlsBridgeService>;
  let feesService: jest.Mocked<FeesAdminService>;
  let logger: jest.Mocked<LoggerService>;

  const mockListing: ListingEntity = {
    id: 'listing-1',
    seller_id: 'seller-1',
    status: ListingStatus.ACTIVE,
    price: { amount: '1000', currency: 'YER' },
    quantity: 10,
    created_at: new Date(),
  } as ListingEntity;

  beforeEach(async () => {
    const mockOrderRepository = {
      findByIdempotencyKey: jest.fn(),
      create: jest.fn(),
    };

    const mockListingRepository = {
      findOne: jest.fn(),
    };

    const mockFeeProfileRepository = {
      findOne: jest.fn(),
    };

    const mockWalletBridge = {
      createHold: jest.fn(),
    };

    const mockDlsBridge = {
      createOrder: jest.fn(),
    };

    const mockFeesService = {
      resolveEffectiveFeePercentage: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicOrderService,
        {
          provide: KnzOrderRepository,
          useValue: mockOrderRepository,
        },
        {
          provide: ListingRepository,
          useValue: mockListingRepository,
        },
        {
          provide: FeeProfileRepository,
          useValue: mockFeeProfileRepository,
        },
        {
          provide: WalletBridgeService,
          useValue: mockWalletBridge,
        },
        {
          provide: DlsBridgeService,
          useValue: mockDlsBridge,
        },
        {
          provide: FeesAdminService,
          useValue: mockFeesService,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<PublicOrderService>(PublicOrderService);
    orderRepository = module.get(KnzOrderRepository);
    listingRepository = module.get(ListingRepository);
    feeProfileRepository = module.get(FeeProfileRepository);
    walletBridge = module.get(WalletBridgeService);
    dlsBridge = module.get(DlsBridgeService);
    feesService = module.get(FeesAdminService);
    logger = module.get(LoggerService);
  });

  describe('createOrder', () => {
    const createDto: CreateKnzOrderDto = {
      listing_id: 'listing-1',
      quantity: 1,
      fulfilment_mode: 'pickup' as any,
    };

    it('should return existing order if idempotency key exists', async () => {
      const existing = new KnzOrderEntity();
      existing.id = 'order-1';
      orderRepository.findByIdempotencyKey.mockResolvedValue(existing);

      const result = await service.createOrder(createDto, 'user-1', 'key-1');

      expect(result).toEqual(existing);
    });

    it('should throw NotFoundException when listing not found', async () => {
      orderRepository.findByIdempotencyKey.mockResolvedValue(null);
      listingRepository.findOne.mockResolvedValue(null);

      await expect(service.createOrder(createDto, 'user-1', 'key-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when ordering own listing', async () => {
      orderRepository.findByIdempotencyKey.mockResolvedValue(null);
      listingRepository.findOne.mockResolvedValue(mockListing);

      await expect(service.createOrder(createDto, 'seller-1', 'key-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw ConflictException when insufficient quantity', async () => {
      orderRepository.findByIdempotencyKey.mockResolvedValue(null);
      listingRepository.findOne.mockResolvedValue(mockListing);
      feesService.resolveEffectiveFeePercentage.mockResolvedValue({
        fee_percentage: 5,
      });

      const invalidDto = { ...createDto, quantity: 100 };

      await expect(service.createOrder(invalidDto, 'user-1', 'key-1')).rejects.toThrow(
        ConflictException,
      );
    });

    it('should create order successfully', async () => {
      orderRepository.findByIdempotencyKey.mockResolvedValue(null);
      listingRepository.findOne.mockResolvedValue(mockListing);
      feesService.resolveEffectiveFeePercentage.mockResolvedValue({
        fee_percentage: 5,
      });

      const saved = new KnzOrderEntity();
      saved.id = 'order-1';
      saved.status = KnzOrderStatus.PENDING;
      orderRepository.create.mockResolvedValue(saved);

      const result = await service.createOrder(createDto, 'user-1', 'key-1');

      expect(result).toEqual(saved);
      expect(orderRepository.create).toHaveBeenCalled();
    });
  });
});
