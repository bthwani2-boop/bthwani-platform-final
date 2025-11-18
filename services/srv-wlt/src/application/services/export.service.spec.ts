import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { ExportService } from './export.service';
import { BalanceService } from './balance.service';
import { AccountRepository } from '../../infrastructure/repositories/account.repository';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import { OpaGuardService } from './opa-guard.service';
import { AccountEntity, AccountType } from '../../infrastructure/entities/account.entity';

describe('ExportService', () => {
  let service: ExportService;
  let balanceService: jest.Mocked<BalanceService>;
  let accountRepository: jest.Mocked<AccountRepository>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;
  let opaGuard: jest.Mocked<OpaGuardService>;

  beforeEach(async () => {
    const mockBalanceService = {
      getStatement: jest.fn(),
      getBalance: jest.fn(),
      listTransactions: jest.fn(),
    };

    const mockAccountRepository = {
      findByType: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const mockAuditLogger = {
      logExport: jest.fn(),
    };

    const mockOpaGuard = {
      canExportUnmasked: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExportService,
        {
          provide: BalanceService,
          useValue: mockBalanceService,
        },
        {
          provide: AccountRepository,
          useValue: mockAccountRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
        {
          provide: AuditLoggerService,
          useValue: mockAuditLogger,
        },
        {
          provide: OpaGuardService,
          useValue: mockOpaGuard,
        },
      ],
    }).compile();

    service = module.get<ExportService>(ExportService);
    balanceService = module.get(BalanceService);
    accountRepository = module.get(AccountRepository);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
    opaGuard = module.get(OpaGuardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('exportStatement', () => {
    it('should export statement with masked privacy level', async () => {
      const request = {
        accountIds: ['account_1', 'account_2'],
        dateFrom: new Date('2025-01-01'),
        dateTo: new Date('2025-01-31'),
        privacyLevel: 'masked' as const,
        userId: 'user_123',
        userRole: 'support',
      };

      balanceService.getStatement
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      opaGuard.canExportUnmasked.mockResolvedValue(false);
      auditLogger.logExport.mockResolvedValue(undefined);

      (service as any).generateSignedUrl = jest.fn().mockResolvedValue('https://signed-url.com/export');

      const result = await service.exportStatement(request);

      expect(result).toMatchObject({
        exportId: expect.stringMatching(/^export_/),
        signedUrl: 'https://signed-url.com/export',
        privacyLevel: 'masked',
      });
      expect(balanceService.getStatement).toHaveBeenCalledTimes(2);
      expect(auditLogger.logExport).toHaveBeenCalledWith(
        expect.objectContaining({
          accountIds: request.accountIds,
          privacyLevel: 'masked',
        }),
      );
    });

    it('should throw BadRequestException when unmasked export not allowed', async () => {
      const request = {
        accountIds: ['account_1'],
        dateFrom: new Date('2025-01-01'),
        dateTo: new Date('2025-01-31'),
        privacyLevel: 'unmasked' as const,
        userId: 'user_123',
        userRole: 'support',
      };

      opaGuard.canExportUnmasked.mockResolvedValue(false);

      await expect(service.exportStatement(request)).rejects.toThrow(BadRequestException);
      await expect(service.exportStatement(request)).rejects.toThrow('Unmasked export not allowed');
    });

    it('should export by account type when accountIds not provided', async () => {
      const request = {
        accountType: AccountType.PARTNER,
        dateFrom: new Date('2025-01-01'),
        dateTo: new Date('2025-01-31'),
        privacyLevel: 'masked' as const,
        userId: 'user_123',
        userRole: 'admin',
      };

      const accounts = [
        { id: 'account_1' },
        { id: 'account_2' },
      ] as AccountEntity[];

      accountRepository.findByType.mockResolvedValue(accounts);
      balanceService.getStatement
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      opaGuard.canExportUnmasked.mockResolvedValue(true);
      auditLogger.logExport.mockResolvedValue(undefined);

      (service as any).generateSignedUrl = jest.fn().mockResolvedValue('https://signed-url.com/export');

      const result = await service.exportStatement(request);

      expect(result).toBeDefined();
      expect(accountRepository.findByType).toHaveBeenCalledWith(AccountType.PARTNER, { limit: 1000 });
      expect(balanceService.getStatement).toHaveBeenCalledTimes(2);
    });

    it('should throw BadRequestException when no accounts specified', async () => {
      const request = {
        dateFrom: new Date('2025-01-01'),
        dateTo: new Date('2025-01-31'),
        privacyLevel: 'masked' as const,
        userId: 'user_123',
        userRole: 'admin',
      };

      await expect(service.exportStatement(request)).rejects.toThrow(BadRequestException);
      await expect(service.exportStatement(request)).rejects.toThrow('No accounts specified');
    });
  });
});

