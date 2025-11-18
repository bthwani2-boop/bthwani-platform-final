import {Test, TestingModule} from '@nestjs/testing';
import {NotFoundException, ConflictException, BadRequestException} from '@nestjs/common';
import {SndProviderService} from './provider.service';
import {SndProviderRepository} from '../../infrastructure/repositories/provider.repository';
import {SndAuditLogger} from './audit-logger.service';
import {LoggerService} from '@core/services/logger.service';
import {SndProviderEntity} from '../../infrastructure/entities/provider.entity';

describe('SndProviderService', () => {
  let service: SndProviderService;
  let providerRepository: jest.Mocked<SndProviderRepository>;
  let auditLogger: jest.Mocked<SndAuditLogger>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockProviderRepository = {
      findByUserId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findOne: jest.fn(),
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
        SndProviderService,
        {
          provide: SndProviderRepository,
          useValue: mockProviderRepository,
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

    service = module.get<SndProviderService>(SndProviderService);
    providerRepository = module.get(SndProviderRepository);
    auditLogger = module.get(SndAuditLogger);
    logger = module.get(LoggerService);
  });

  describe('createProvider', () => {
    const createDto = {
      user_id: 'user-1',
      name: 'Test Provider',
      email: 'test@example.com',
      category_ids: ['category-1'],
    };

    it('should create provider successfully', async () => {
      providerRepository.findByUserId.mockResolvedValue(null);

      const saved = new SndProviderEntity();
      saved.id = 'provider-1';
      saved.user_id = 'user-1';
      saved.name = 'Test Provider';
      providerRepository.create.mockResolvedValue(saved);

      const result = await service.createProvider(createDto, 'admin-1');

      expect(result).toEqual(saved);
      expect(providerRepository.create).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });

    it('should throw ConflictException when provider already exists', async () => {
      const existing = new SndProviderEntity();
      providerRepository.findByUserId.mockResolvedValue(existing);

      await expect(service.createProvider(createDto, 'admin-1')).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('validateProvider', () => {
    it('should return true for active and verified provider', async () => {
      const provider = new SndProviderEntity();
      provider.id = 'provider-1';
      provider.is_active = true;
      provider.is_verified = true;
      providerRepository.findOne.mockResolvedValue(provider);

      const result = await service.validateProvider('provider-1');

      expect(result).toBe(true);
    });

    it('should return false for inactive provider', async () => {
      const provider = new SndProviderEntity();
      provider.is_active = false;
      provider.is_verified = true;
      providerRepository.findOne.mockResolvedValue(provider);

      const result = await service.validateProvider('provider-1');

      expect(result).toBe(false);
    });
  });

  describe('getProvider', () => {
    it('should return provider when found', async () => {
      const provider = new SndProviderEntity();
      provider.id = 'provider-1';
      providerRepository.findOne.mockResolvedValue(provider);

      const result = await service.getProvider('provider-1');

      expect(result).toEqual(provider);
    });

    it('should throw NotFoundException when provider not found', async () => {
      providerRepository.findOne.mockResolvedValue(null);

      await expect(service.getProvider('provider-1')).rejects.toThrow(NotFoundException);
    });
  });
});

