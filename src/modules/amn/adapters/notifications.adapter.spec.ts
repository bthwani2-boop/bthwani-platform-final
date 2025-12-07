import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { AmnNotificationAdapter } from './notifications.adapter';
import { LoggerService } from '../../../core/services/logger.service';

describe('AmnNotificationAdapter', () => {
  let adapter: AmnNotificationAdapter;
  let httpService: HttpService;
  let configService: ConfigService;
  let loggerService: LoggerService;

  const mockHttpService = {
    post: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config: Record<string, string> = {
        NOTIFICATIONS_API_URL: 'http://localhost:3002',
        NOTIFICATIONS_TIMEOUT_MS: '5000',
        VAR_AMN_OPS_ADMIN_IDS: 'admin-1,admin-2',
        VAR_AMN_SOS_EMERGENCY_CONTACTS_DEFAULT: '[{"type":"phone","value":"911"}]',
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
        AmnNotificationAdapter,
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

    adapter = module.get<AmnNotificationAdapter>(AmnNotificationAdapter);
    httpService = module.get<HttpService>(HttpService);
    configService = module.get<ConfigService>(ConfigService);
    loggerService = module.get<LoggerService>(LoggerService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('sendTripUpdate', () => {
    it('should send trip update notification successfully', async () => {
      const mockResponse = {
        data: {
          notification_id: 'notif-123',
          status: 'sent',
          user_id: 'user-123',
        },
      };

      mockHttpService.post.mockReturnValue(of(mockResponse));

      await adapter.sendTripUpdate('user-123', 'trip-456', 'in_progress', 'Trip started');

      expect(mockHttpService.post).toHaveBeenCalledWith(
        'http://localhost:3002/notifications/push',
        expect.objectContaining({
          user_id: 'user-123',
          type: 'amn_trip_update',
          trip_id: 'trip-456',
          status: 'in_progress',
        }),
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-Service-Name': 'amn',
          }),
        }),
      );
    });

    it('should handle notification failure gracefully', async () => {
      mockHttpService.post.mockReturnValue(
        throwError(() => new Error('Service unavailable')),
      );

      await adapter.sendTripUpdate('user-123', 'trip-456', 'in_progress', 'Trip started');

      expect(mockLogger.error).toHaveBeenCalled();
      // Should not throw
    });
  });

  describe('sendSOSAlert', () => {
    it('should send SOS alerts to multiple recipients', async () => {
      const mockResponse = {
        data: {
          notification_id: 'notif-123',
          status: 'sent',
          user_id: 'user-123',
        },
      };

      mockHttpService.post.mockReturnValue(of(mockResponse));

      await adapter.sendSOSAlert(
        'trip-456',
        { lat: 15.3694, lng: 44.191 },
        'user-123',
        'SANA',
      );

      // Should be called multiple times (triggeredBy + ops admins)
      expect(mockHttpService.post).toHaveBeenCalledTimes(3); // triggeredBy + 2 admins
    });
  });

  describe('sendOfferNotification', () => {
    it('should send offer notification successfully', async () => {
      const mockResponse = {
        data: {
          notification_id: 'notif-123',
          status: 'sent',
          user_id: 'captain-123',
        },
      };

      mockHttpService.post.mockReturnValue(of(mockResponse));

      await adapter.sendOfferNotification('captain-123', 'trip-456', 1500);

      expect(mockHttpService.post).toHaveBeenCalledWith(
        'http://localhost:3002/notifications/push',
        expect.objectContaining({
          user_id: 'captain-123',
          type: 'amn_offer_available',
          trip_id: 'trip-456',
          fare_yer: 1500,
          priority: 'high',
        }),
        expect.anything(),
      );
    });
  });

  describe('retry strategy', () => {
    it('should retry on failure', async () => {
      mockHttpService.post
        .mockReturnValueOnce(throwError(() => new Error('Network error')))
        .mockReturnValueOnce(throwError(() => new Error('Network error')))
        .mockReturnValueOnce(
          of({
            data: {
              notification_id: 'notif-123',
              status: 'sent',
              user_id: 'user-123',
            },
          }),
        );

      await adapter.sendTripUpdate('user-123', 'trip-456', 'in_progress', 'Trip started');

      expect(mockHttpService.post).toHaveBeenCalledTimes(3);
    });

    it('should fallback to logging after max retries', async () => {
      mockHttpService.post.mockReturnValue(
        throwError(() => new Error('Service unavailable')),
      );

      await adapter.sendTripUpdate('user-123', 'trip-456', 'in_progress', 'Trip started');

      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Notification fallback to logging',
        expect.anything(),
      );
    });
  });

  describe('circuit breaker', () => {
    it('should open circuit after threshold failures', async () => {
      mockHttpService.post.mockReturnValue(
        throwError(() => new Error('Service unavailable')),
      );

      // Trigger multiple failures
      for (let i = 0; i < 6; i++) {
        await adapter.sendTripUpdate('user-123', 'trip-456', 'in_progress', 'Trip started');
      }

      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Notifications circuit breaker opened',
        expect.anything(),
      );
    });
  });
});
