import { Test, TestingModule } from '@nestjs/testing';
import { KnzMetricsCollectorService } from './metrics-collector.service';
import { ListingRepository } from '../../infrastructure/repositories/listing.repository';
import { KnzOrderRepository } from '../../infrastructure/repositories/knz-order.repository';
import { AbuseReportRepository } from '../../infrastructure/repositories/abuse-report.repository';
import { ListingStatus } from '../../infrastructure/entities/listing.entity';
import { KnzOrderStatus } from '../../infrastructure/entities/knz-order.entity';
import { AbuseReportStatus } from '../../infrastructure/entities/abuse-report.entity';

describe('KnzMetricsCollectorService', () => {
  let service: KnzMetricsCollectorService;
  let listingRepository: jest.Mocked<ListingRepository>;
  let orderRepository: jest.Mocked<KnzOrderRepository>;
  let abuseReportRepository: jest.Mocked<AbuseReportRepository>;

  beforeEach(async () => {
    const mockListingRepository = {
      count: jest.fn(),
    };

    const mockOrderRepository = {
      count: jest.fn(),
    };

    const mockAbuseReportRepository = {
      count: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KnzMetricsCollectorService,
        {
          provide: ListingRepository,
          useValue: mockListingRepository,
        },
        {
          provide: KnzOrderRepository,
          useValue: mockOrderRepository,
        },
        {
          provide: AbuseReportRepository,
          useValue: mockAbuseReportRepository,
        },
      ],
    }).compile();

    service = module.get<KnzMetricsCollectorService>(KnzMetricsCollectorService);
    listingRepository = module.get(ListingRepository);
    orderRepository = module.get(KnzOrderRepository);
    abuseReportRepository = module.get(AbuseReportRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getKpis', () => {
    it('should return KPIs successfully', async () => {
      listingRepository.count.mockResolvedValueOnce(100); // total listings
      listingRepository.count.mockResolvedValueOnce(80); // active listings
      listingRepository.count.mockResolvedValueOnce(10); // pending listings
      orderRepository.count.mockResolvedValueOnce(200); // total orders
      orderRepository.count.mockResolvedValueOnce(50); // pending orders
      orderRepository.count.mockResolvedValueOnce(140); // completed orders
      orderRepository.count.mockResolvedValueOnce(10); // cancelled orders
      abuseReportRepository.count.mockResolvedValueOnce(30); // total reports
      abuseReportRepository.count.mockResolvedValueOnce(5); // pending reports
      abuseReportRepository.count.mockResolvedValueOnce(20); // resolved reports

      const kpis = await service.getKpis();

      expect(kpis).toHaveProperty('total_listings');
      expect(kpis).toHaveProperty('active_listings');
      expect(kpis).toHaveProperty('pending_listings');
      expect(kpis).toHaveProperty('total_orders');
      expect(kpis).toHaveProperty('pending_orders');
      expect(kpis).toHaveProperty('completed_orders');
      expect(kpis).toHaveProperty('cancelled_orders');
      expect(kpis).toHaveProperty('total_abuse_reports');
      expect(kpis).toHaveProperty('pending_reports');
      expect(kpis).toHaveProperty('resolved_reports');

      expect(kpis.total_listings).toBe(100);
      expect(kpis.active_listings).toBe(80);
      expect(kpis.pending_listings).toBe(10);
      expect(kpis.total_orders).toBe(200);
      expect(kpis.pending_orders).toBe(50);
      expect(kpis.completed_orders).toBe(140);
      expect(kpis.cancelled_orders).toBe(10);
      expect(kpis.total_abuse_reports).toBe(30);
      expect(kpis.pending_reports).toBe(5);
      expect(kpis.resolved_reports).toBe(20);
    });

    it('should handle zero counts', async () => {
      listingRepository.count.mockResolvedValue(0);
      orderRepository.count.mockResolvedValue(0);
      abuseReportRepository.count.mockResolvedValue(0);

      const kpis = await service.getKpis();

      expect(kpis.total_listings).toBe(0);
      expect(kpis.active_listings).toBe(0);
      expect(kpis.total_orders).toBe(0);
      expect(kpis.total_abuse_reports).toBe(0);
    });
  });
});

