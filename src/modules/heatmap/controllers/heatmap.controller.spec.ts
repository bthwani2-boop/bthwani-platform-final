import { Test, TestingModule } from '@nestjs/testing';
import { HeatmapController } from './heatmap.controller';
import { HeatmapService } from '../services/heatmap.service';
import { HeatmapType, TimeBucket, ServiceFilter } from '../dto/heatmap-query.dto';

describe('HeatmapController', () => {
  let controller: HeatmapController;
  let service: HeatmapService;

  const mockService = {
    getHeatmap: jest.fn(),
    getCaptainHeatmap: jest.fn(),
    getPartnerHeatmap: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HeatmapController],
      providers: [
        {
          provide: HeatmapService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<HeatmapController>(HeatmapController);
    service = module.get<HeatmapService>(HeatmapService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getOpsHeatmap', () => {
    it('should call service.getHeatmap with correct parameters', async () => {
      // Arrange
      const query = {
        type: HeatmapType.DEMAND,
        service: ServiceFilter.ALL,
        time_bucket: TimeBucket.NOW,
      };
      const user = { sub: 'user_123', roles: ['ops'] };
      const expectedResult = {
        tiles: [],
        metadata: {
          total_tiles: 0,
          time_bucket: TimeBucket.NOW,
          service: ServiceFilter.ALL,
          generated_at: new Date().toISOString(),
        },
      };

      mockService.getHeatmap.mockResolvedValue(expectedResult);

      // Act
      const result = await controller.getOpsHeatmap(query as any, user as any);

      // Assert
      expect(service.getHeatmap).toHaveBeenCalledWith(query);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getCaptainHeatmap', () => {
    it('should call service.getCaptainHeatmap with correct parameters', async () => {
      // Arrange
      const query = {
        service: ServiceFilter.ALL,
        bounds: '15.3523,15.3473,44.2067,44.2017',
      };
      const user = { sub: 'captain_123', roles: ['captain'] };
      const expectedResult = {
        hot_zones: [],
        generated_at: new Date().toISOString(),
        refresh_in_sec: 60,
      };

      mockService.getCaptainHeatmap.mockResolvedValue(expectedResult);

      // Act
      const result = await controller.getCaptainHeatmap(query as any, user as any);

      // Assert
      expect(service.getCaptainHeatmap).toHaveBeenCalledWith(query);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getPartnerHeatmap', () => {
    it('should call service.getPartnerHeatmap with correct parameters', async () => {
      // Arrange
      const query = {
        time_bucket: TimeBucket.WEEK,
      };
      const user = { sub: 'partner_123', roles: ['partner'] };
      const expectedResult = {
        customer_origins: [],
        partner_id: 'partner_123',
        time_bucket: TimeBucket.WEEK,
        generated_at: new Date().toISOString(),
      };

      mockService.getPartnerHeatmap.mockResolvedValue(expectedResult);

      // Act
      const result = await controller.getPartnerHeatmap(query as any, user as any);

      // Assert
      expect(service.getPartnerHeatmap).toHaveBeenCalledWith(user.sub, query);
      expect(result).toEqual(expectedResult);
    });
  });
});

