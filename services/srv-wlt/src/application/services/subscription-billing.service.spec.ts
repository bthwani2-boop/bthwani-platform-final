import { Test, TestingModule } from '@nestjs/testing';
import { SubscriptionBillingService } from './subscription-billing.service';
import { SubscriptionService } from './subscription.service';
import { LoggerService } from '@core/services/logger.service';

describe('SubscriptionBillingService', () => {
  let service: SubscriptionBillingService;
  let subscriptionService: jest.Mocked<SubscriptionService>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockSubscriptionService = {
      processRenewals: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionBillingService,
        {
          provide: SubscriptionService,
          useValue: mockSubscriptionService,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<SubscriptionBillingService>(SubscriptionBillingService);
    subscriptionService = module.get(SubscriptionService);
    logger = module.get(LoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processRenewals', () => {
    it('should process renewals successfully', async () => {
      subscriptionService.processRenewals.mockResolvedValue({
        processed: 5,
        failed: 0,
      });

      await service.processRenewals();

      expect(subscriptionService.processRenewals).toHaveBeenCalled();
      expect(logger.log).toHaveBeenCalledWith('Starting subscription renewals processing');
      expect(logger.log).toHaveBeenCalledWith('Subscription renewals processing completed', {
        processed: 5,
        failed: 0,
      });
    });

    it('should handle errors gracefully', async () => {
      const error = new Error('Processing failed');
      subscriptionService.processRenewals.mockRejectedValue(error);

      await service.processRenewals();

      expect(logger.error).toHaveBeenCalledWith(
        'Failed to process subscription renewals',
        expect.objectContaining({
          error: error.message,
        }),
      );
    });
  });

  describe('markExpiredSubscriptions', () => {
    it('should mark expired subscriptions', async () => {
      await service.markExpiredSubscriptions();

      expect(logger.log).toHaveBeenCalledWith('Starting expired subscriptions marking');
      expect(logger.log).toHaveBeenCalledWith('Expired subscriptions marking completed');
    });
  });

  describe('processOverdueInvoices', () => {
    it('should process overdue invoices', async () => {
      await service.processOverdueInvoices();

      expect(logger.log).toHaveBeenCalledWith('Starting overdue invoices processing');
      expect(logger.log).toHaveBeenCalledWith('Overdue invoices processing completed');
    });
  });
});

