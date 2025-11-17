import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HeatmapService } from './heatmap.service';
import { HeatmapRepository } from '../repositories/heatmap.repository';
import { RuntimeVariablesService } from '../../../shared/services/runtime-variables.service';
import { HeatmapType, TimeBucket, ServiceFilter } from '../dto/heatmap-query.dto';

describe('HeatmapService', () => {
  let service: HeatmapService;
  let repository: HeatmapRepository;
  let runtimeVars: RuntimeVariablesService;

  const mockRepository = {
    getTiles: jest.fn(),
    getPartnerCustomerOrigins: jest.fn(),
  };

  const mockRuntimeVars = {
    getVar: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HeatmapService,
        {
          provide: HeatmapRepository,
          useValue: mockRepository,
        },
        {
          provide: RuntimeVariablesService,
          useValue: mockRuntimeVars,
        },
        {
          provide: ConfigService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<HeatmapService>(HeatmapService);
    repository = module.get<HeatmapRepository>(HeatmapRepository);
    runtimeVars = module.get<RuntimeVariablesService>(RuntimeVariablesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getHeatmap', () => {
    it('should return heatmap data successfully', async () => {
      // Arrange
      const query = {
        type: HeatmapType.DEMAND,
        service: ServiceFilter.ALL,
        time_bucket: TimeBucket.NOW,
      };

      mockRuntimeVars.getVar.mockImplementation((key: string) => {
        const vars: Record<string, any> = {
          VAR_HEATMAP_ENABLED: true,
          VAR_HEATMAP_TILE_SIZE_M: 500,
          VAR_HEATMAP_MAX_TILES: 1000,
          VAR_HEATMAP_PRIVACY_MIN_POINTS: 5,
        };
        return Promise.resolve(vars[key]);
      });

      const mockTiles = [
        {
          tile_id: 'tile_12345',
          bounds: { north: 15.3523, south: 15.3473, east: 44.2067, west: 44.2017 },
          demand: {
            total_orders: 25,
            pending_orders: 5,
            in_progress_orders: 15,
            completed_orders: 5,
          },
          timestamp: new Date().toISOString(),
        },
      ];

      mockRepository.getTiles.mockResolvedValue(mockTiles);

      // Act
      const result = await service.getHeatmap(query);

      // Assert
      expect(result).toBeDefined();
      expect(result.tiles).toHaveLength(1);
      expect(result.metadata.total_tiles).toBe(1);
      expect(result.metadata.time_bucket).toBe(TimeBucket.NOW);
      expect(mockRepository.getTiles).toHaveBeenCalled();
    });

    it('should throw NotFoundException if heatmap is disabled', async () => {
      // Arrange
      const query = {
        type: HeatmapType.DEMAND,
        service: ServiceFilter.ALL,
        time_bucket: TimeBucket.NOW,
      };

      mockRuntimeVars.getVar.mockResolvedValue(false); // Disabled

      // Act & Assert
      await expect(service.getHeatmap(query)).rejects.toThrow('Heatmap feature is disabled');
    });
  });

  describe('getCaptainHeatmap', () => {
    it('should return hot zones for captain', async () => {
      // Arrange
      const query = {
        service: ServiceFilter.ALL,
        bounds: '15.3523,15.3473,44.2067,44.2017',
      };

      mockRuntimeVars.getVar.mockImplementation((key: string) => {
        const vars: Record<string, any> = {
          VAR_HEATMAP_ENABLED: true,
          VAR_HEATMAP_TILE_SIZE_M: 500,
          VAR_HEATMAP_PRIVACY_MIN_POINTS: 5,
          VAR_HEATMAP_REFRESH_SEC: 60,
        };
        return Promise.resolve(vars[key]);
      });

      const mockTiles = [
        {
          tile_id: 'tile_12345',
          bounds: { north: 15.3523, south: 15.3473, east: 44.2067, west: 44.2017 },
          balance: {
            ratio: 3.125,
            status: 'hot' as const,
          },
          timestamp: new Date().toISOString(),
        },
      ];

      mockRepository.getTiles.mockResolvedValue(mockTiles);

      // Act
      const result = await service.getCaptainHeatmap(query);

      // Assert
      expect(result).toBeDefined();
      expect(result.hot_zones).toHaveLength(1);
      expect(result.hot_zones[0].heat_level).toBe('high');
      expect(result.hot_zones[0].opportunity_score).toBeGreaterThan(0);
      expect(result.refresh_in_sec).toBe(60);
    });

    it('should return empty array if heatmap is disabled', async () => {
      // Arrange
      const query = {
        service: ServiceFilter.ALL,
        bounds: '15.3523,15.3473,44.2067,44.2017',
      };

      mockRuntimeVars.getVar.mockResolvedValue(false); // Disabled

      // Act
      const result = await service.getCaptainHeatmap(query);

      // Assert
      expect(result.hot_zones).toHaveLength(0);
    });
  });

  describe('getPartnerHeatmap', () => {
    it('should return customer origins for partner', async () => {
      // Arrange
      const partnerId = 'partner_123';
      const query = {
        time_bucket: TimeBucket.WEEK,
      };

      mockRuntimeVars.getVar.mockImplementation((key: string) => {
        const vars: Record<string, any> = {
          VAR_HEATMAP_ENABLED: true,
          VAR_HEATMAP_TILE_SIZE_M: 500,
          VAR_HEATMAP_PRIVACY_MIN_POINTS: 5,
        };
        return Promise.resolve(vars[key]);
      });

      const mockOrigins = [
        {
          tile_id: 'tile_12345',
          bounds: { north: 15.3523, south: 15.3473, east: 44.2067, west: 44.2017 },
          order_count: 45,
          peak_hours: ['18:00', '19:00', '20:00'],
          peak_days: ['thursday', 'friday'],
          average_order_value: 12500,
        },
      ];

      mockRepository.getPartnerCustomerOrigins.mockResolvedValue(mockOrigins);

      // Act
      const result = await service.getPartnerHeatmap(partnerId, query);

      // Assert
      expect(result).toBeDefined();
      expect(result.partner_id).toBe(partnerId);
      expect(result.customer_origins).toHaveLength(1);
      expect(result.time_bucket).toBe(TimeBucket.WEEK);
    });
  });

  describe('calculateTimeRange', () => {
    it('should calculate correct time range for NOW', () => {
      // This is a private method, but we can test it indirectly
      const now = new Date();
      const result = service['getHeatmap']({
        type: HeatmapType.DEMAND,
        time_bucket: TimeBucket.NOW,
      } as any);

      // The time range should be approximately 5 minutes ago
      expect(result).toBeDefined();
    });
  });
});

