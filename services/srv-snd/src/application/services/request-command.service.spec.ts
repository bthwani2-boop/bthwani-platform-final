import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { SndRequestCommandService } from './request-command.service';
import { SndRequestRepository } from '../repositories/request.repository';
import { SndCategoryRepository } from '../repositories/category.repository';
import { RoutingEngineService } from './routing-engine.service';
import { SndNotificationAdapter } from '../adapters/notification.adapter';
import { SndAuditLogger } from './audit-logger.service';
import { LoggerService } from '@core/services/logger.service';
import {
  SndRequestEntity,
  SndRequestType,
  SndRequestStatus,
  SndRoutingType,
} from '../../infrastructure/entities/request.entity';
import { SndCategoryEntity } from '../entities/category.entity';
import { CreateRequestDto } from '../dto/requests/create-request.dto';

describe('SndRequestCommandService', () => {
  let service: SndRequestCommandService;
  let requestRepository: jest.Mocked<SndRequestRepository>;
  let categoryRepository: jest.Mocked<SndCategoryRepository>;
  let routingEngine: jest.Mocked<RoutingEngineService>;
  let notificationAdapter: jest.Mocked<SndNotificationAdapter>;
  let auditLogger: jest.Mocked<SndAuditLogger>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockRequestRepository = {
      findByIdempotencyKey: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findOne: jest.fn(),
    };

    const mockCategoryRepository = {
      findOne: jest.fn(),
    };

    const mockRoutingEngine = {
      routeRequest: jest.fn(),
      assignProvider: jest.fn(),
    };

    const mockNotificationAdapter = {
      notifyRequestCreated: jest.fn(),
      notifyStatusChange: jest.fn(),
    };

    const mockAuditLogger = {
      log: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SndRequestCommandService,
        {
          provide: SndRequestRepository,
          useValue: mockRequestRepository,
        },
        {
          provide: SndCategoryRepository,
          useValue: mockCategoryRepository,
        },
        {
          provide: RoutingEngineService,
          useValue: mockRoutingEngine,
        },
        {
          provide: SndNotificationAdapter,
          useValue: mockNotificationAdapter,
        },
        {
          provide: SndAuditLogger,
          useValue: mockAuditLogger,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<SndRequestCommandService>(SndRequestCommandService);
    requestRepository = module.get(SndRequestRepository);
    categoryRepository = module.get(SndCategoryRepository);
    routingEngine = module.get(RoutingEngineService);
    notificationAdapter = module.get(SndNotificationAdapter);
    auditLogger = module.get(SndAuditLogger);
    logger = module.get(LoggerService);
  });

  describe('createRequest', () => {
    const createDto: CreateRequestDto = {
      type: SndRequestType.SPECIALIZED,
      title: 'Test Request',
      description: 'Test description',
      category_id: 'category-1',
    };

    it('should return existing request if idempotency key exists', async () => {
      const existing = new SndRequestEntity();
      existing.id = 'request-1';
      requestRepository.findByIdempotencyKey.mockResolvedValue(existing);

      const result = await service.createRequest('requester-1', createDto, 'key-1');

      expect(result).toEqual(existing);
      expect(categoryRepository.findOne).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when category not found', async () => {
      requestRepository.findByIdempotencyKey.mockResolvedValue(null);
      categoryRepository.findOne.mockResolvedValue(null);

      await expect(service.createRequest('requester-1', createDto, 'key-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when category is inactive', async () => {
      const category = new SndCategoryEntity();
      category.id = 'category-1';
      category.is_active = false;

      requestRepository.findByIdempotencyKey.mockResolvedValue(null);
      categoryRepository.findOne.mockResolvedValue(category);

      await expect(service.createRequest('requester-1', createDto, 'key-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException for non-specialized requests', async () => {
      const invalidDto: CreateRequestDto = {
        type: SndRequestType.INSTANT,
        title: 'Test',
        description: 'Test',
      };

      requestRepository.findByIdempotencyKey.mockResolvedValue(null);

      await expect(service.createRequest('requester-1', invalidDto, 'key-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should create specialized request successfully', async () => {
      const category = new SndCategoryEntity();
      category.id = 'category-1';
      category.is_active = true;

      requestRepository.findByIdempotencyKey.mockResolvedValue(null);
      categoryRepository.findOne.mockResolvedValue(category);
      routingEngine.routeRequest.mockResolvedValue(SndRoutingType.SPECIALIZED_PROVIDER);

      const saved = new SndRequestEntity();
      saved.id = 'request-1';
      saved.status = SndRequestStatus.ROUTED;
      requestRepository.create.mockResolvedValue(saved);

      const result = await service.createRequest('requester-1', createDto, 'key-1');

      expect(result).toEqual(saved);
      expect(requestRepository.create).toHaveBeenCalled();
      expect(routingEngine.routeRequest).toHaveBeenCalled();
      expect(notificationAdapter.notifyRequestCreated).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });
  });
});
