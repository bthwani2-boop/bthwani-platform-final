import { Test, TestingModule } from '@nestjs/testing';
import { OpaGuardService } from './opa-guard.service';
import { ConfigService } from './config.service';
import { LoggerService } from '@core/services/logger.service';
import {
  RuntimeConfigEntity,
  ConfigStatus,
} from '../../infrastructure/entities/runtime-config.entity';

describe('OpaGuardService', () => {
  let service: OpaGuardService;
  let configService: jest.Mocked<ConfigService>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockConfigService = {
      getConfig: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OpaGuardService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<OpaGuardService>(OpaGuardService);
    configService = module.get(ConfigService);
    logger = module.get(LoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('canExportUnmasked', () => {
    it('should return true for admin role', async () => {
      configService.getConfig.mockResolvedValue(null);

      const result = await service.canExportUnmasked('user_123', 'admin');

      expect(result).toBe(true);
    });

    it('should return true for finance role', async () => {
      configService.getConfig.mockResolvedValue(null);

      const result = await service.canExportUnmasked('user_123', 'finance');

      expect(result).toBe(true);
    });

    it('should return false for support role', async () => {
      const result = await service.canExportUnmasked('user_123', 'support');

      expect(result).toBe(false);
    });

    it('should return false when sensitive mode enabled', async () => {
      const sensitiveModeConfig = new RuntimeConfigEntity();
      sensitiveModeConfig.key = 'VAR_SENSITIVE_MODE_ENABLED';
      sensitiveModeConfig.value = 'true';
      sensitiveModeConfig.status = ConfigStatus.PUBLISHED;

      configService.getConfig.mockResolvedValue(sensitiveModeConfig);

      const result = await service.canExportUnmasked('user_123', 'admin');

      expect(result).toBe(false);
    });
  });

  describe('requiresStepUp', () => {
    it('should return true for settlement_approve operation', async () => {
      const result = await service.requiresStepUp('settlement_approve', 'user_123', 'admin');

      expect(result).toBe(true);
    });

    it('should return true for config_update operation', async () => {
      const result = await service.requiresStepUp('config_update', 'user_123', 'admin');

      expect(result).toBe(true);
    });

    it('should return false for other operations', async () => {
      const result = await service.requiresStepUp('account_read', 'user_123', 'admin');

      expect(result).toBe(false);
    });
  });

  describe('checkRoleScope', () => {
    it('should return true for admin role (wildcard)', async () => {
      const result = await service.checkRoleScope('admin', 'account', 'read');

      expect(result).toBe(true);
    });

    it('should return true for user role with allowed permission', async () => {
      const result = await service.checkRoleScope('user', 'account', 'read');

      expect(result).toBe(true);
    });

    it('should return false for user role with denied permission', async () => {
      const result = await service.checkRoleScope('user', 'account', 'write');

      expect(result).toBe(false);
    });

    it('should return false for unknown role', async () => {
      const result = await service.checkRoleScope('unknown', 'account', 'read');

      expect(result).toBe(false);
    });
  });
});
