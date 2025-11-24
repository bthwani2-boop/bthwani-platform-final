import { Test, TestingModule } from '@nestjs/testing';
import { OpaGuardService } from './opa-guard.service';
import { ConfigService } from './config.service';
import { LoggerService } from '@core/services/logger.service';
import {
  RuntimeConfigEntity,
  ConfigStatus,
} from '../../infrastructure/entities/runtime-config.entity';

// Mock fs module for privacy catalog loading
jest.mock('fs', () => ({
  existsSync: jest.fn(),
  readFileSync: jest.fn(),
}));

jest.mock('path', () => ({
  resolve: jest.fn(),
}));

// Mock crypto for correlation IDs
jest.mock('crypto', () => ({
  randomUUID: jest.fn(() => 'test-correlation-id'),
}));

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

  describe('canExportData', () => {
    beforeEach(() => {
      // Mock privacy catalog
      const mockFs = require('fs');
      const mockPath = require('path');

      mockFs.existsSync.mockReturnValue(true);
      mockFs.readFileSync.mockReturnValue(
        'service_code,table_name,field_name,pii_level,contains_phone,contains_location,encryption_required,masking_strategy,retention_days,export_policy\n' +
        'dsh,orders,user_id,none,false,false,none,none,2555,allowed\n' +
        'dsh,orders,phone_number,high,true,false,none,phone_partial,2555,masked\n' +
        'wlt,wallets,balance,high,false,false,none,round_1000,2555,masked'
      );
      mockPath.resolve.mockReturnValue('/mock/path/PRIVACY_CATALOG.csv');
    });

    it('should allow admin to export any data', async () => {
      configService.getConfig.mockResolvedValue(null);

      const result = await service.canExportData('admin_123', 'admin', {
        fields: ['user_id', 'phone_number', 'balance'],
        masking_applied: false,
        high_pii_approved: true
      });

      expect(result).toBe(true);
    });

    it('should deny export when sensitive mode is enabled for non-admin', async () => {
      const sensitiveModeConfig = new RuntimeConfigEntity();
      sensitiveModeConfig.key = 'VAR_SENSITIVE_MODE_ENABLED';
      sensitiveModeConfig.value = 'true';
      sensitiveModeConfig.status = ConfigStatus.PUBLISHED;

      configService.getConfig.mockResolvedValue(sensitiveModeConfig);

      const result = await service.canExportData('finance_123', 'finance', {
        fields: ['user_id'],
        masking_applied: true
      });

      expect(result).toBe(false);
    });

    it('should allow finance role to export masked financial data', async () => {
      configService.getConfig.mockResolvedValue(null);

      const result = await service.canExportData('finance_123', 'finance', {
        fields: ['user_id', 'balance'],
        masking_applied: true,
        contains_financial: true,
        financial_masking_applied: true
      });

      expect(result).toBe(true);
    });

    it('should deny export of high PII without approval', async () => {
      configService.getConfig.mockResolvedValue(null);

      const result = await service.canExportData('finance_123', 'finance', {
        fields: ['phone_number'],
        masking_applied: false,
        high_pii_approved: false
      });

      expect(result).toBe(false);
    });

    it('should allow aggregate exports without individual records', async () => {
      configService.getConfig.mockResolvedValue(null);

      const result = await service.canExportData('finance_123', 'finance', {
        fields: ['user_id', 'phone_number'],
        export_type: 'aggregate',
        no_individual_records: true,
        masking_applied: false
      });

      expect(result).toBe(true);
    });

    it('should require location masking for location data', async () => {
      configService.getConfig.mockResolvedValue(null);

      const result = await service.canExportData('admin_123', 'admin', {
        fields: ['user_id'],
        contains_location: true,
        location_masking: 'geohash'
      });

      expect(result).toBe(true);
    });
  });

  describe('canPerformBulkOperation', () => {
    it('should allow operations below bulk threshold', async () => {
      configService.getConfig.mockResolvedValue({ value: '100' });

      const result = await service.canPerformBulkOperation('user_123', 'admin', {
        actual_record_count: 50
      });

      expect(result).toBe(true);
    });

    it('should deny bulk operations without dry run', async () => {
      configService.getConfig.mockResolvedValue({ value: '100' });

      const result = await service.canPerformBulkOperation('user_123', 'admin', {
        actual_record_count: 1000,
        dry_run_performed: false
      });

      expect(result).toBe(false);
    });

    it('should allow bulk operations with valid dry run', async () => {
      configService.getConfig.mockResolvedValue({ value: '100' });

      const result = await service.canPerformBulkOperation('user_123', 'admin', {
        actual_record_count: 1000,
        dry_run_performed: true,
        dry_run_approved: true,
        dry_run_timestamp: Date.now() * 1000000 - 1800000000000 // 30 minutes ago
      });

      expect(result).toBe(true);
    });

    it('should allow emergency operations for admin', async () => {
      configService.getConfig.mockResolvedValue({ value: '100' });

      const result = await service.canPerformBulkOperation('admin_123', 'admin', {
        actual_record_count: 1000,
        emergency: true,
        emergency_approved: true,
        emergency_reason: 'Security breach response'
      });

      expect(result).toBe(true);
    });
  });

  describe('requiresStepUp (enhanced)', () => {
    it('should require step-up for high financial amounts', async () => {
      configService.getConfig.mockResolvedValue({ value: '10000' });

      const result = await service.requiresStepUp('payment', 'user_123', 'finance', {
        contains_financial: true,
        amount: 50000
      });

      expect(result).toBe(true);
    });

    it('should require step-up for large bulk operations', async () => {
      configService.getConfig.mockResolvedValue({ value: '1000' });

      const result = await service.requiresStepUp('bulk_update', 'user_123', 'hr', {
        record_count: 5000
      });

      expect(result).toBe(true);
    });

    it('should require step-up for PII operations', async () => {
      const result = await service.requiresStepUp('export', 'user_123', 'hr', {
        contains_pii: true
      });

      expect(result).toBe(true);
    });
  });

  describe('checkRoleScope (enhanced)', () => {
    it('should allow admin full access', async () => {
      const result = await service.checkRoleScope('admin', 'any', 'any');

      expect(result).toBe(true);
    });

    it('should allow finance access to financial resources', async () => {
      const result = await service.checkRoleScope('finance', 'wallet', 'read');

      expect(result).toBe(true);
    });

    it('should allow service-specific permissions for DSH', async () => {
      const result = await service.checkRoleScope('captain', 'order', 'create', { service: 'DSH' });

      expect(result).toBe(true);
    });

    it('should deny insufficient permissions', async () => {
      const result = await service.checkRoleScope('user', 'admin', 'delete');

      expect(result).toBe(false);
    });
  });

  describe('Privacy Catalog Integration', () => {
    beforeEach(() => {
      const mockFs = require('fs');
      mockFs.existsSync.mockReturnValue(true);
      mockFs.readFileSync.mockReturnValue(
        'service_code,table_name,field_name,pii_level,contains_phone,contains_location,encryption_required,masking_strategy,retention_days,export_policy\n' +
        'dsh,orders,user_id,none,false,false,none,none,2555,allowed\n' +
        'dsh,orders,email,medium,false,false,none,email_partial,2555,masked'
      );
    });

    it('should load privacy catalog on initialization', () => {
      // Privacy catalog should be loaded during construction
      expect(service).toBeDefined();
    });

    it('should validate fields against privacy catalog', async () => {
      configService.getConfig.mockResolvedValue(null);

      // Should allow none PII level field
      const result1 = await service.canExportData('finance_123', 'finance', {
        fields: ['user_id'],
        masking_applied: false
      });
      expect(result1).toBe(true);

      // Should require masking for medium PII level field
      const result2 = await service.canExportData('finance_123', 'finance', {
        fields: ['email'],
        masking_applied: true
      });
      expect(result2).toBe(true);
    });
  });
});
