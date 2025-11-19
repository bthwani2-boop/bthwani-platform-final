import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { ConfigService } from './config.service';
import { RuntimeConfigRepository } from '../../infrastructure/repositories/runtime-config.repository';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import {
  RuntimeConfigEntity,
  ConfigScope,
  ConfigStatus,
} from '../../infrastructure/entities/runtime-config.entity';

describe('ConfigService', () => {
  let service: ConfigService;
  let nestConfigService: jest.Mocked<NestConfigService>;
  let runtimeConfigRepository: jest.Mocked<RuntimeConfigRepository>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockNestConfigService = {
      get: jest.fn(),
    };

    const mockRuntimeConfigRepository = {
      findByKey: jest.fn(),
      findPublished: jest.fn(),
      findDraft: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const mockAuditLogger = {
      logConfigUpdate: jest.fn(),
      logConfigPublish: jest.fn(),
      logConfigRollback: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConfigService,
        {
          provide: NestConfigService,
          useValue: mockNestConfigService,
        },
        {
          provide: RuntimeConfigRepository,
          useValue: mockRuntimeConfigRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
        {
          provide: AuditLoggerService,
          useValue: mockAuditLogger,
        },
      ],
    }).compile();

    service = module.get<ConfigService>(ConfigService);
    nestConfigService = module.get(NestConfigService);
    runtimeConfigRepository = module.get(RuntimeConfigRepository);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getConfig', () => {
    it('should return config by key and scope', async () => {
      const request = {
        key: 'VAR_TEST',
        scope: ConfigScope.PARTNER,
        scopeValue: 'partner_123',
      };

      const config = new RuntimeConfigEntity();
      config.id = 'config_123';
      config.key = 'VAR_TEST';
      config.scope = ConfigScope.PARTNER;
      config.scope_value = 'partner_123';
      config.value = 'test_value';
      config.status = ConfigStatus.PUBLISHED;

      runtimeConfigRepository.findByKey.mockResolvedValue(config);

      const result = await service.getConfig(request);

      expect(result).toEqual(config);
      expect(runtimeConfigRepository.findByKey).toHaveBeenCalledWith(
        'VAR_TEST',
        ConfigScope.PARTNER,
        'partner_123',
      );
    });

    it('should return published config when scope not provided', async () => {
      const request = {
        key: 'VAR_TEST',
      };

      const config = new RuntimeConfigEntity();
      config.id = 'config_123';
      config.key = 'VAR_TEST';
      config.value = 'test_value';
      config.status = ConfigStatus.PUBLISHED;

      runtimeConfigRepository.findPublished.mockResolvedValue([config]);

      const result = await service.getConfig(request);

      expect(result).toEqual(config);
      expect(runtimeConfigRepository.findPublished).toHaveBeenCalledWith('VAR_TEST');
    });

    it('should return null when config not found', async () => {
      const request = {
        key: 'VAR_NON_EXISTENT',
      };

      runtimeConfigRepository.findPublished.mockResolvedValue([]);

      const result = await service.getConfig(request);

      expect(result).toBeNull();
    });
  });

  describe('updateConfig', () => {
    it('should create new config when not exists', async () => {
      const request = {
        key: 'VAR_NEW',
        scope: ConfigScope.GLOBAL,
        value: 'new_value',
        userId: 'user_123',
      };

      runtimeConfigRepository.findByKey.mockResolvedValue(null);

      const createdConfig = new RuntimeConfigEntity();
      createdConfig.id = 'config_new';
      createdConfig.key = 'VAR_NEW';
      createdConfig.scope = ConfigScope.GLOBAL;
      createdConfig.value = 'new_value';
      createdConfig.status = ConfigStatus.PUBLISHED;
      createdConfig.published_by = 'user_123';

      runtimeConfigRepository.create.mockResolvedValue(createdConfig);
      auditLogger.logConfigUpdate.mockResolvedValue(undefined);

      const result = await service.updateConfig(request);

      expect(result).toEqual(createdConfig);
      expect(runtimeConfigRepository.create).toHaveBeenCalled();
      expect(auditLogger.logConfigUpdate).toHaveBeenCalled();
    });

    it('should create draft when updating published config', async () => {
      const request = {
        key: 'VAR_EXISTING',
        scope: ConfigScope.GLOBAL,
        value: 'updated_value',
        userId: 'user_123',
      };

      const existing = new RuntimeConfigEntity();
      existing.id = 'config_existing';
      existing.key = 'VAR_EXISTING';
      existing.value = 'old_value';
      existing.status = ConfigStatus.PUBLISHED;

      runtimeConfigRepository.findByKey.mockResolvedValue(existing);

      const draft = new RuntimeConfigEntity();
      draft.id = 'config_draft';
      draft.key = 'VAR_EXISTING';
      draft.value = 'updated_value';
      draft.status = ConfigStatus.DRAFT;
      draft.previous_value = 'old_value';

      runtimeConfigRepository.create.mockResolvedValue(draft);
      auditLogger.logConfigUpdate.mockResolvedValue(undefined);

      const result = await service.updateConfig(request);

      expect(result).toEqual(draft);
      expect(result.status).toBe(ConfigStatus.DRAFT);
      expect(result.previous_value).toBe('old_value');
    });

    it('should update draft when preview is true', async () => {
      const request = {
        key: 'VAR_DRAFT',
        scope: ConfigScope.GLOBAL,
        value: 'updated_draft_value',
        userId: 'user_123',
        preview: true,
      };

      const existingDraft = new RuntimeConfigEntity();
      existingDraft.id = 'config_draft';
      existingDraft.key = 'VAR_DRAFT';
      existingDraft.value = 'draft_value';
      existingDraft.status = ConfigStatus.DRAFT;

      runtimeConfigRepository.findDraft.mockResolvedValue(existingDraft);
      runtimeConfigRepository.update.mockResolvedValue(existingDraft);
      auditLogger.logConfigUpdate.mockResolvedValue(undefined);

      const result = await service.updateConfig(request);

      expect(result.value).toBe('updated_draft_value');
      expect(runtimeConfigRepository.update).toHaveBeenCalled();
    });
  });

  describe('publishConfig', () => {
    it('should publish draft config successfully', async () => {
      const key = 'VAR_DRAFT';
      const userId = 'user_123';

      const draft = new RuntimeConfigEntity();
      draft.id = 'config_draft';
      draft.key = key;
      draft.scope = ConfigScope.GLOBAL;
      draft.value = 'draft_value';
      draft.status = ConfigStatus.DRAFT;

      runtimeConfigRepository.findDraft.mockResolvedValue(draft);
      runtimeConfigRepository.findByKey.mockResolvedValue(null);
      runtimeConfigRepository.update.mockResolvedValue(draft);
      auditLogger.logConfigPublish.mockResolvedValue(undefined);

      const result = await service.publishConfig(key, userId);

      expect(result.status).toBe(ConfigStatus.PUBLISHED);
      expect(result.published_by).toBe(userId);
      expect(result.published_at).toBeDefined();
      expect(auditLogger.logConfigPublish).toHaveBeenCalled();
    });

    it('should throw NotFoundException when draft not found', async () => {
      const key = 'VAR_NON_EXISTENT';
      const userId = 'user_123';

      runtimeConfigRepository.findDraft.mockResolvedValue(null);

      await expect(service.publishConfig(key, userId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('rollbackConfig', () => {
    it('should rollback config successfully', async () => {
      const key = 'VAR_CONFIG';
      const userId = 'user_123';

      const published = new RuntimeConfigEntity();
      published.id = 'config_published';
      published.key = key;
      published.value = 'current_value';
      published.previous_value = 'old_value';
      published.status = ConfigStatus.PUBLISHED;

      runtimeConfigRepository.findPublished.mockResolvedValue([published]);
      runtimeConfigRepository.update.mockResolvedValue(published);
      auditLogger.logConfigRollback.mockResolvedValue(undefined);

      const result = await service.rollbackConfig(key, userId);

      expect(result.value).toBe('old_value');
      expect(result.status).toBe(ConfigStatus.ROLLED_BACK);
      expect(result.rolled_back_by).toBe(userId);
      expect(auditLogger.logConfigRollback).toHaveBeenCalled();
    });

    it('should throw NotFoundException when published config not found', async () => {
      const key = 'VAR_NON_EXISTENT';
      const userId = 'user_123';

      runtimeConfigRepository.findPublished.mockResolvedValue([]);

      await expect(service.rollbackConfig(key, userId)).rejects.toThrow(NotFoundException);
    });
  });
});
