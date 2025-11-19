import { Test, TestingModule } from '@nestjs/testing';
import { ReportingQueryService } from './reporting-query.service';
import { KnzOrderRepository } from '../repositories/knz-order.repository';
import { ListingRepository } from '../repositories/listing.repository';
import { KnzOrderEntity, KnzOrderStatus } from '../entities/knz-order.entity';
import { ListingEntity, ListingStatus } from '../entities/listing.entity';

describe('ReportingQueryService', () => {
  let service: ReportingQueryService;
  let orderRepository: jest.Mocked<KnzOrderRepository>;
  let listingRepository: jest.Mocked<ListingRepository>;

  beforeEach(async () => {
    const mockOrderRepository = {
      findBySeller: jest.fn(),
      findByBuyer: jest.fn(),
      findOne: jest.fn(),
    };

    const mockListingRepository = {
      findBySeller: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportingQueryService,
        {
          provide: KnzOrderRepository,
          useValue: mockOrderRepository,
        },
        {
          provide: ListingRepository,
          useValue: mockListingRepository,
        },
      ],
    }).compile();

    service = module.get<ReportingQueryService>(ReportingQueryService);
    orderRepository = module.get(KnzOrderRepository);
    listingRepository = module.get(ListingRepository);
  });

  describe('getSellerOrders', () => {
    it('should return seller orders', async () => {
      const orders = [new KnzOrderEntity()];
      orderRepository.findBySeller.mockResolvedValue(orders);

      const result = await service.getSellerOrders('seller-1', {});

      expect(result).toBeDefined();
      expect(orderRepository.findBySeller).toHaveBeenCalled();
    });
  });

  describe('getBuyerOrders', () => {
    it('should return buyer orders', async () => {
      const orders = [new KnzOrderEntity()];
      orderRepository.findByBuyer.mockResolvedValue(orders);

      const result = await service.getBuyerOrders('buyer-1', {});

      expect(result).toBeDefined();
      expect(orderRepository.findByBuyer).toHaveBeenCalled();
    });
  });
});
