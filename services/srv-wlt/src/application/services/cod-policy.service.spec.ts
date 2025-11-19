import { Test, TestingModule } from '@nestjs/testing';
import { CodPolicyService } from './cod-policy.service';
import { ConfigService } from './config.service';
import { AccountRepository } from '../../infrastructure/repositories/account.repository';
import { LoggerService } from '@core/services/logger.service';
import { AccountEntity, AccountType } from '../../infrastructure/entities/account.entity';
import {
  RuntimeConfigEntity,
  ConfigStatus,
} from '../../infrastructure/entities/runtime-config.entity';

describe('CodPolicyService', () => {
  let service: CodPolicyService;
  let configService: jest.Mocked<ConfigService>;
  let accountRepository: jest.Mocked<AccountRepository>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockConfigService = {
      getConfig: jest.fn(),
    };

    const mockAccountRepository = {
      findByOwnerAndType: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CodPolicyService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: AccountRepository,
          useValue: mockAccountRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<CodPolicyService>(CodPolicyService);
    configService = module.get(ConfigService);
    accountRepository = module.get(AccountRepository);
    logger = module.get(LoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getCodLimits', () => {
    it('should return COD limits successfully', async () => {
      const captainId = 'captain_123';

      const codCapConfig = new RuntimeConfigEntity();
      codCapConfig.key = 'VAR_RIDER_COD_CAP';
      codCapConfig.value = '100000';
      codCapConfig.status = ConfigStatus.PUBLISHED;

      const floatMinConfig = new RuntimeConfigEntity();
      floatMinConfig.key = 'VAR_COD_FLOAT_MIN';
      floatMinConfig.value = '50000';
      floatMinConfig.status = ConfigStatus.PUBLISHED;

      const coverageRatioConfig = new RuntimeConfigEntity();
      coverageRatioConfig.key = 'VAR_COD_COVERAGE_RATIO';
      coverageRatioConfig.value = '0.8';
      coverageRatioConfig.status = ConfigStatus.PUBLISHED;

      const account = new AccountEntity();
      account.id = 'account_123';
      account.account_type = AccountType.CAPTAIN;

      configService.getConfig
        .mockResolvedValueOnce(codCapConfig)
        .mockResolvedValueOnce(floatMinConfig)
        .mockResolvedValueOnce(coverageRatioConfig);
      accountRepository.findByOwnerAndType.mockResolvedValue(account);

      const result = await service.getCodLimits(captainId);

      expect(result).toMatchObject({
        captainId,
        codCap: 100000,
        floatMin: 50000,
        coverageRatio: 0.8,
      });
      expect(accountRepository.findByOwnerAndType).toHaveBeenCalledWith(
        captainId,
        AccountType.CAPTAIN,
      );
    });

    it('should use default values when config not found', async () => {
      const captainId = 'captain_456';

      configService.getConfig.mockResolvedValue(null);
      accountRepository.findByOwnerAndType.mockResolvedValue(null);

      const result = await service.getCodLimits(captainId);

      expect(result).toMatchObject({
        captainId,
        codCap: 100000,
        floatMin: 50000,
        coverageRatio: 0.8,
      });
    });

    it('should handle service-specific config', async () => {
      const captainId = 'captain_789';
      const serviceRef = 'DSH';

      const globalConfig = new RuntimeConfigEntity();
      globalConfig.key = 'VAR_RIDER_COD_CAP';
      globalConfig.value = '100000';
      globalConfig.status = ConfigStatus.PUBLISHED;

      const serviceConfig = new RuntimeConfigEntity();
      serviceConfig.key = 'VAR_RIDER_COD_CAP';
      serviceConfig.value = '150000';
      serviceConfig.status = ConfigStatus.PUBLISHED;

      configService.getConfig
        .mockResolvedValueOnce(globalConfig)
        .mockResolvedValueOnce(serviceConfig)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);
      accountRepository.findByOwnerAndType.mockResolvedValue(null);

      const result = await service.getCodLimits(captainId, undefined, serviceRef);

      expect(result.codCap).toBe(150000);
    });
  });
});
