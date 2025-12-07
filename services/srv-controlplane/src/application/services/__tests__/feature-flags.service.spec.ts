import { Test, TestingModule } from '@nestjs/testing';
import { FeatureFlagsService } from '../feature-flags.service';
import { FeatureFlagRepository } from '../../../infrastructure/repositories/feature-flag.repository';
import { AuditLogRepository } from '../../../infrastructure/repositories/audit-log.repository';
import { FeatureFlagEntity } from '../../../infrastructure/entities/feature-flag.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('FeatureFlagsService', () => {
  let service: FeatureFlagsService;
  let repository: jest.Mocked<FeatureFlagRepository>;
  let auditRepository: jest.Mocked<AuditLogRepository>;

  beforeEach(async () => {
    const mockRepository = {
      findById: jest.fn(),
      findByKey: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
    };

    const mockAuditRepository = {
      logChange: jest.fn(),
      getEntityHistory: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FeatureFlagsService,
        {
          provide: FeatureFlagRepository,
          useValue: mockRepository,
        },
        {
          provide: AuditLogRepository,
          useValue: mockAuditRepository,
        },
      ],
    }).compile();

    service = module.get<FeatureFlagsService>(FeatureFlagsService);
    repository = module.get(FeatureFlagRepository);
    auditRepository = module.get(AuditLogRepository);
  });

  describe('create', () => {
    it('should create feature flag successfully', async () => {
      const dto = {
        flagKey: 'TEST_FEATURE',
        name: 'Test Feature',
        serviceRef: 'TEST_SERVICE',
        description: 'Test feature flag',
      };

      const saved = new FeatureFlagEntity();
      saved.id = 'flag-id';
      saved.flag_key = dto.flagKey;

      repository.findByKey.mockResolvedValue(null);
      repository.save.mockResolvedValue(saved);

      const result = await service.create(dto, 'user-id');

      expect(result).toEqual(saved);
      expect(repository.findByKey).toHaveBeenCalledWith(dto.flagKey);
      expect(repository.save).toHaveBeenCalled();
      expect(auditRepository.logChange).toHaveBeenCalled();
    });

    it('should throw BadRequestException if flagKey already exists', async () => {
      const dto = {
        flagKey: 'EXISTING_FLAG',
        name: 'Existing Feature',
        serviceRef: 'TEST_SERVICE',
      };

      const existing = new FeatureFlagEntity();
      repository.findByKey.mockResolvedValue(existing);

      await expect(service.create(dto, 'user-id')).rejects.toThrow(BadRequestException);
    });
  });

  describe('toggle', () => {
    it('should toggle feature flag successfully', async () => {
      const flag = new FeatureFlagEntity();
      flag.id = 'flag-id';
      flag.flag_key = 'TEST_FEATURE';
      flag.enabled = false;

      const toggled = { ...flag, enabled: true };

      repository.findById.mockResolvedValue(flag);
      repository.save.mockResolvedValue(toggled);

      const result = await service.toggle('flag-id', true, 'Enable feature', 'user-id');

      expect(result.enabled).toBe(true);
      expect(repository.save).toHaveBeenCalled();
      expect(auditRepository.logChange).toHaveBeenCalled();
    });

    it('should throw NotFoundException if flag not found', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.toggle('non-existent', true, 'reason', 'user-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('isEnabled', () => {
    it('should return true if feature is enabled', async () => {
      const flag = new FeatureFlagEntity();
      flag.flag_key = 'TEST_FEATURE';
      flag.enabled = true;
      flag.rollout_percentage = 100;

      repository.findByKey.mockResolvedValue(flag);

      const result = await service.isEnabled('TEST_FEATURE', {
        environment: 'production',
        serviceRef: 'TEST_SERVICE',
      });

      expect(result).toBe(true);
    });

    it('should return false if feature is disabled', async () => {
      const flag = new FeatureFlagEntity();
      flag.flag_key = 'TEST_FEATURE';
      flag.enabled = false;

      repository.findByKey.mockResolvedValue(flag);

      const result = await service.isEnabled('TEST_FEATURE', {
        environment: 'production',
        serviceRef: 'TEST_SERVICE',
      });

      expect(result).toBe(false);
    });
  });
});
