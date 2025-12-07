import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { AmnWalletAdapter } from './wallet.adapter';
import { LoggerService } from '../../../core/services/logger.service';

describe('AmnWalletAdapter', () => {
  let adapter: AmnWalletAdapter;
  let httpService: HttpService;
  let configService: ConfigService;
  let loggerService: LoggerService;

  const mockHttpService = {
    post: jest.fn(),
    get: jest.fn(),
    axiosRef: {
      post: jest.fn(),
      get: jest.fn(),
    },
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config: Record<string, string> = {
        WLT_API_URL: 'http://localhost:3001',
        WLT_TIMEOUT_MS: '10000',
      };
      return config[key];
    }),
  };

  const mockLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AmnWalletAdapter,
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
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

    adapter = module.get<AmnWalletAdapter>(AmnWalletAdapter);
    httpService = module.get<HttpService>(HttpService);
    configService = module.get<ConfigService>(ConfigService);
    loggerService = module.get<LoggerService>(LoggerService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('chargePassenger', () => {
    it('should charge passenger successfully', async () => {
      const mockResponse = {
        data: {
          transfer_id: 'transfer-123',
          transaction_id: 'txn-456',
          status: 'success',
          from_account_id: 'passenger-123',
          to_account_id: 'platform_amn',
          amount_yer: 1500,
          currency: 'YER',
        },
      };

      mockHttpService.post.mockReturnValue(of(mockResponse));

      const result = await adapter.chargePassenger(
        'passenger-123',
        1500,
        'trip-789',
        'idempotency-key-123',
      );

      expect(result).toEqual({ transactionId: 'txn-456' });
      expect(mockHttpService.post).toHaveBeenCalledWith(
        'http://localhost:3001/api/wlt/transfers',
        expect.objectContaining({
          from_account_id: 'passenger-123',
          to_account_id: 'platform_amn',
          amount_yer: 1500,
          service_ref: 'AMN',
        }),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Idempotency-Key': 'idempotency-key-123',
          }),
        }),
      );
    });

    it('should handle insufficient balance', async () => {
      const mockResponse = {
        data: {
          transfer_id: 'transfer-123',
          transaction_id: 'txn-456',
          status: 'failed',
          from_account_id: 'passenger-123',
          to_account_id: 'platform_amn',
          amount_yer: 1500,
          currency: 'YER',
        },
      };

      mockHttpService.post.mockReturnValue(of(mockResponse));

      await expect(
        adapter.chargePassenger('passenger-123', 1500, 'trip-789', 'idempotency-key-123'),
      ).rejects.toThrow('Charge failed: txn-456');
    });

    it('should handle service unavailable', async () => {
      mockHttpService.post.mockReturnValue(
        throwError(() => new Error('ECONNREFUSED')),
      );

      await expect(
        adapter.chargePassenger('passenger-123', 1500, 'trip-789', 'idempotency-key-123'),
      ).rejects.toThrow('Charge failed: ECONNREFUSED');
      expect(mockLogger.error).toHaveBeenCalled();
    });

    it('should handle timeout', async () => {
      mockHttpService.post.mockReturnValue(
        throwError(() => new Error('ETIMEDOUT')),
      );

      await expect(
        adapter.chargePassenger('passenger-123', 1500, 'trip-789', 'idempotency-key-123'),
      ).rejects.toThrow();
    });
  });

  describe('payoutCaptain', () => {
    it('should payout captain successfully', async () => {
      const mockResponse = {
        data: {
          transfer_id: 'transfer-456',
          transaction_id: 'txn-789',
          status: 'success',
          from_account_id: 'platform_amn',
          to_account_id: 'captain-123',
          amount_yer: 1200,
          currency: 'YER',
        },
      };

      mockHttpService.post.mockReturnValue(of(mockResponse));

      const result = await adapter.payoutCaptain(
        'captain-123',
        1200,
        'trip-789',
        'idempotency-key-456',
      );

      expect(result).toEqual({ transactionId: 'txn-789' });
      expect(mockHttpService.post).toHaveBeenCalledWith(
        'http://localhost:3001/api/wlt/transfers',
        expect.objectContaining({
          from_account_id: 'platform_amn',
          to_account_id: 'captain-123',
          amount_yer: 1200,
          service_ref: 'AMN',
        }),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Idempotency-Key': 'idempotency-key-456',
          }),
        }),
      );
    });

    it('should handle payout failure', async () => {
      const mockResponse = {
        data: {
          transfer_id: 'transfer-456',
          transaction_id: 'txn-789',
          status: 'failed',
          from_account_id: 'platform_amn',
          to_account_id: 'captain-123',
          amount_yer: 1200,
          currency: 'YER',
        },
      };

      mockHttpService.post.mockReturnValue(of(mockResponse));

      await expect(
        adapter.payoutCaptain('captain-123', 1200, 'trip-789', 'idempotency-key-456'),
      ).rejects.toThrow('Payout failed: txn-789');
    });
  });

  describe('getBalance', () => {
    it('should get balance successfully', async () => {
      const mockResponse = {
        data: {
          balanceYer: 5000,
        },
      };

      mockHttpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.getBalance('account-123');

      expect(result).toEqual({ balanceYer: 5000 });
      expect(mockHttpService.get).toHaveBeenCalledWith(
        'http://localhost:3001/api/wlt/accounts/account-123/balance',
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-Service-Name': 'amn',
          }),
        }),
      );
    });

    it('should handle account not found', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 404 } })),
      );

      await expect(adapter.getBalance('invalid-account')).rejects.toThrow();
      expect(mockLogger.error).toHaveBeenCalled();
    });
  });
});
