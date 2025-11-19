import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ProvidersService } from './providers.service';
import { ConfigService as WltConfigService } from './config.service';
import { LedgerEngine } from './ledger-engine.service';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ProvidersService', () => {
  let service: ProvidersService;
  let configService: jest.Mocked<ConfigService>;
  let wltConfigService: jest.Mocked<WltConfigService>;
  let ledgerEngine: jest.Mocked<LedgerEngine>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockConfigService = {
      get: jest.fn((key: string, defaultValue?: string) => {
        if (key === 'VAR_WLT_PROVIDER_PRIMARY') return 'kuraimi_epay';
        if (key === 'VAR_KURAIMI_EPAY_API_URL') return 'https://api.kuraimi.com';
        if (key === 'VAR_KURAIMI_EPAY_API_KEY') return 'test_key';
        if (key === 'VAR_WEBHOOK_REPLAY_WINDOW_SEC') return 300;
        return defaultValue || '';
      }),
    };

    const mockWltConfigService = {
      getConfig: jest.fn(),
    };

    const mockLedgerEngine = {
      post: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const mockAuditLogger = {
      logProviderCharge: jest.fn(),
      logProviderRefund: jest.fn(),
    };

    mockedAxios.create = jest.fn(() => ({
      post: jest.fn(),
    })) as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProvidersService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: WltConfigService,
          useValue: mockWltConfigService,
        },
        {
          provide: LedgerEngine,
          useValue: mockLedgerEngine,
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

    service = module.get<ProvidersService>(ProvidersService);
    configService = module.get(ConfigService);
    wltConfigService = module.get(WltConfigService);
    ledgerEngine = module.get(LedgerEngine);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('charge', () => {
    it('should charge successfully via provider', async () => {
      const request = {
        accountId: 'account_123',
        amount: 10000,
        currency: 'YER',
        providerCode: 'kuraimi_epay',
      };

      const httpClient = {
        post: jest.fn().mockResolvedValue({
          data: { transaction_id: 'provider_txn_123', status: 'success' },
        }),
      };

      (service as any).httpClient = httpClient;
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logProviderCharge.mockResolvedValue(undefined);

      const result = await service.charge(request);

      expect(result).toMatchObject({
        status: 'succeeded',
        amount: 10000,
        currency: 'YER',
      });
      expect(ledgerEngine.post).toHaveBeenCalled();
      expect(auditLogger.logProviderCharge).toHaveBeenCalled();
    });

    it('should throw BadRequestException when amount is zero or negative', async () => {
      const request = {
        accountId: 'account_123',
        amount: 0,
        providerCode: 'kuraimi_epay',
      };

      await expect(service.charge(request)).rejects.toThrow(BadRequestException);
      await expect(service.charge(request)).rejects.toThrow('Charge amount must be positive');
    });

    it('should use primary provider when providerCode not provided', async () => {
      const request = {
        accountId: 'account_123',
        amount: 10000,
      };

      const httpClient = {
        post: jest.fn().mockResolvedValue({
          data: { transaction_id: 'provider_txn_123' },
        }),
      };

      (service as any).httpClient = httpClient;
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logProviderCharge.mockResolvedValue(undefined);

      await service.charge(request);

      expect(logger.log).toHaveBeenCalledWith(
        'Charging via provider',
        expect.objectContaining({
          provider: 'kuraimi_epay',
        }),
      );
    });
  });

  describe('handleWebhook', () => {
    it('should process webhook successfully', async () => {
      const payload = {
        event: 'refund.succeeded',
        signature: 'valid_signature',
        issued_at: new Date().toISOString(),
        data: {
          transaction_ref: 'txn_123',
          amount: 5000,
          account_id: 'account_123',
        },
      };

      configService.get.mockImplementation((key: string) => {
        if (key === 'VAR_KURAIMI_EPAY_WEBHOOK_SECRET') return 'secret';
        return undefined;
      });

      const crypto = require('crypto');
      const expectedSignature = crypto
        .createHmac('sha256', 'secret')
        .update(JSON.stringify(payload.data))
        .digest('hex');

      (service as any).verifyWebhookSignature = jest.fn().mockResolvedValue(true);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logProviderRefund.mockResolvedValue(undefined);

      await service.handleWebhook('kuraimi_epay', {
        ...payload,
        signature: expectedSignature,
      });

      expect(ledgerEngine.post).toHaveBeenCalled();
    });

    it('should throw BadRequestException when signature is invalid', async () => {
      const payload = {
        event: 'refund.succeeded',
        signature: 'invalid_signature',
        issued_at: new Date().toISOString(),
        data: {},
      };

      (service as any).verifyWebhookSignature = jest.fn().mockResolvedValue(false);

      await expect(service.handleWebhook('kuraimi_epay', payload)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.handleWebhook('kuraimi_epay', payload)).rejects.toThrow(
        'Invalid webhook signature',
      );
    });

    it('should throw BadRequestException when replay window exceeded', async () => {
      const oldDate = new Date();
      oldDate.setMinutes(oldDate.getMinutes() - 10);

      const payload = {
        event: 'refund.succeeded',
        signature: 'valid_signature',
        issued_at: oldDate.toISOString(),
        data: {},
      };

      (service as any).verifyWebhookSignature = jest.fn().mockResolvedValue(true);

      await expect(service.handleWebhook('kuraimi_epay', payload)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.handleWebhook('kuraimi_epay', payload)).rejects.toThrow(
        'Webhook replay window exceeded',
      );
    });
  });
});
