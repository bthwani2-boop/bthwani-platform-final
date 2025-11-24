import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { RoutingEngineService } from './routing-engine.service';
import { SndRequestRepository } from '../repositories/request.repository';
import { SndConfigRepository } from '../repositories/snd-config.repository';
import { SndProviderService } from './provider.service';
import { LoggerService } from '@core/services/logger.service';
import {
  SndRequestEntity,
  SndRequestType,
  SndRoutingType,
  SndRequestStatus,
} from '../../infrastructure/entities/request.entity';
import { SndConfigEntity, SndConfigScope } from '../entities/snd-config.entity';

describe('RoutingEngineService', () => {
  let service: RoutingEngineService;
  let requestRepository: jest.Mocked<SndRequestRepository>;
  let configRepository: jest.Mocked<SndConfigRepository>;
  let providerService: jest.Mocked<SndProviderService>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockRequestRepository = {
      update: jest.fn(),
    };

    const mockConfigRepository = {
      findByKey: jest.fn(),
    };

    const mockProviderService = {
      validateProvider: jest.fn(),
      getProvider: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoutingEngineService,
        {
          provide: SndRequestRepository,
          useValue: mockRequestRepository,
        },
        {
          provide: SndConfigRepository,
          useValue: mockConfigRepository,
        },
        {
          provide: SndProviderService,
          useValue: mockProviderService,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<RoutingEngineService>(RoutingEngineService);
    requestRepository = module.get(SndRequestRepository);
    configRepository = module.get(SndConfigRepository);
    providerService = module.get(SndProviderService);
    logger = module.get(LoggerService);
  });

  describe('routeRequest', () => {
    it('should route to specialized provider by default', async () => {
      const request = new SndRequestEntity();
      request.type = SndRequestType.SPECIALIZED;
      request.category_id = 'category-1';

      configRepository.findByKey.mockResolvedValue(null);

      const result = await service.routeRequest(request);

      expect(result).toBe(SndRoutingType.SPECIALIZED_PROVIDER);
    });

    it('should route to manual queue when config policy is manual', async () => {
      const request = new SndRequestEntity();
      request.type = SndRequestType.SPECIALIZED;

      const config = new SndConfigEntity();
      config.key = 'routing.policy';
      config.value = { policy: 'manual' };
      config.scope = SndConfigScope.GLOBAL;

      configRepository.findByKey.mockResolvedValueOnce(null);
      configRepository.findByKey.mockResolvedValueOnce(config);

      const result = await service.routeRequest(request);

      expect(result).toBe(SndRoutingType.MANUAL_QUEUE);
    });

    it('should throw error for non-specialized requests', async () => {
      const request = new SndRequestEntity();
      request.type = SndRequestType.INSTANT;

      await expect(service.routeRequest(request)).rejects.toThrow();
    });
  });

  describe('assignProvider', () => {
    it('should assign provider successfully', async () => {
      const request = new SndRequestEntity();
      request.id = 'request-1';
      request.type = SndRequestType.SPECIALIZED;
      request.status = SndRequestStatus.ROUTED;
      request.category_id = 'category-1';

      providerService.validateProvider.mockResolvedValue(true);
      const provider = { id: 'provider-1', category_ids: ['category-1'] };
      providerService.getProvider.mockResolvedValue(provider as any);
      requestRepository.update.mockResolvedValue(request);

      await service.assignProvider(request, 'provider-1');

      expect(providerService.validateProvider).toHaveBeenCalledWith('provider-1');
      expect(requestRepository.update).toHaveBeenCalled();
    });

    it('should throw BadRequestException when provider is invalid', async () => {
      const request = new SndRequestEntity();
      request.type = SndRequestType.SPECIALIZED;
      request.status = SndRequestStatus.ROUTED;

      providerService.validateProvider.mockResolvedValue(false);

      await expect(service.assignProvider(request, 'provider-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when provider category mismatch', async () => {
      const request = new SndRequestEntity();
      request.type = SndRequestType.SPECIALIZED;
      request.status = SndRequestStatus.ROUTED;
      request.category_id = 'category-1';

      providerService.validateProvider.mockResolvedValue(true);
      const provider = { id: 'provider-1', category_ids: ['category-2'] };
      providerService.getProvider.mockResolvedValue(provider as any);

      await expect(service.assignProvider(request, 'provider-1')).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
