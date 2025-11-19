import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PaymentIntentService } from './payment-intent.service';
import { PaymentIntentRepository } from '../../infrastructure/repositories/payment-intent.repository';
import { ProvidersService } from './providers.service';
import { AccountService } from './account.service';
import { LedgerEngine } from './ledger-engine.service';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';
import {
  PaymentIntentEntity,
  PaymentIntentStatus,
} from '../../infrastructure/entities/payment-intent.entity';
import { AccountEntity, AccountType } from '../../infrastructure/entities/account.entity';

describe('PaymentIntentService', () => {
  let service: PaymentIntentService;
  let paymentIntentRepository: jest.Mocked<PaymentIntentRepository>;
  let providersService: jest.Mocked<ProvidersService>;
  let accountService: jest.Mocked<AccountService>;
  let ledgerEngine: jest.Mocked<LedgerEngine>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockPaymentIntentRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByOrderReference: jest.fn(),
      updateStatus: jest.fn(),
      updateCaptureAmount: jest.fn(),
    };

    const mockProvidersService = {
      charge: jest.fn(),
    };

    const mockAccountService = {
      getOrCreateAccount: jest.fn(),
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
      logPaymentIntent: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentIntentService,
        {
          provide: PaymentIntentRepository,
          useValue: mockPaymentIntentRepository,
        },
        {
          provide: ProvidersService,
          useValue: mockProvidersService,
        },
        {
          provide: AccountService,
          useValue: mockAccountService,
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

    service = module.get<PaymentIntentService>(PaymentIntentService);
    paymentIntentRepository = module.get(PaymentIntentRepository);
    providersService = module.get(ProvidersService);
    accountService = module.get(AccountService);
    ledgerEngine = module.get(LedgerEngine);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createIntent', () => {
    it('should create payment intent successfully', async () => {
      const request = {
        orderReference: 'order_123',
        amount: 10000,
        currency: 'YER',
        customerId: 'customer_123',
      };

      const account = new AccountEntity();
      account.id = 'account_123';
      account.account_type = AccountType.USER;

      const createdIntent = new PaymentIntentEntity();
      createdIntent.id = 'intent_123';
      createdIntent.order_reference = request.orderReference;
      createdIntent.amount = request.amount;
      createdIntent.currency = request.currency;
      createdIntent.status = PaymentIntentStatus.REQUIRES_PAYMENT_METHOD;

      paymentIntentRepository.findByOrderReference.mockResolvedValue(null);
      accountService.getOrCreateAccount.mockResolvedValue(account);
      paymentIntentRepository.create.mockResolvedValue(createdIntent);
      auditLogger.logPaymentIntent.mockResolvedValue(undefined);

      const result = await service.createIntent(request, 'idempotency_123');

      expect(result).toEqual(createdIntent);
      expect(paymentIntentRepository.findByOrderReference).toHaveBeenCalledWith(
        request.orderReference,
      );
      expect(accountService.getOrCreateAccount).toHaveBeenCalledWith({
        ownerId: request.customerId,
        accountType: AccountType.USER,
      });
      expect(paymentIntentRepository.create).toHaveBeenCalled();
    });

    it('should return existing intent when order reference exists', async () => {
      const request = {
        orderReference: 'order_123',
        amount: 10000,
      };

      const existingIntent = new PaymentIntentEntity();
      existingIntent.id = 'intent_existing';
      existingIntent.order_reference = request.orderReference;

      paymentIntentRepository.findByOrderReference.mockResolvedValue(existingIntent);

      const result = await service.createIntent(request, 'idempotency_123');

      expect(result).toEqual(existingIntent);
      expect(paymentIntentRepository.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when amount is zero or negative', async () => {
      const request = {
        orderReference: 'order_123',
        amount: 0,
      };

      await expect(service.createIntent(request, 'idempotency_123')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createIntent(request, 'idempotency_123')).rejects.toThrow(
        'Amount must be positive',
      );
    });

    it('should initiate provider charge when providerCode provided', async () => {
      const request = {
        orderReference: 'order_123',
        amount: 10000,
        customerId: 'customer_123',
        providerCode: 'kuraimi_epay',
      };

      const account = new AccountEntity();
      account.id = 'account_123';

      const createdIntent = new PaymentIntentEntity();
      createdIntent.id = 'intent_123';
      createdIntent.status = PaymentIntentStatus.PROCESSING;

      paymentIntentRepository.findByOrderReference.mockResolvedValue(null);
      accountService.getOrCreateAccount.mockResolvedValue(account);
      providersService.charge.mockResolvedValue({
        transaction_ref: 'txn_123',
        status: 'succeeded',
      });
      paymentIntentRepository.create.mockResolvedValue(createdIntent);
      auditLogger.logPaymentIntent.mockResolvedValue(undefined);

      await service.createIntent(request, 'idempotency_123');

      expect(providersService.charge).toHaveBeenCalledWith(
        expect.objectContaining({
          accountId: account.id,
          amount: request.amount,
          providerCode: request.providerCode,
        }),
      );
    });
  });

  describe('getIntent', () => {
    it('should return intent when found', async () => {
      const intentId = 'intent_123';
      const intent = new PaymentIntentEntity();
      intent.id = intentId;
      intent.status = PaymentIntentStatus.REQUIRES_PAYMENT_METHOD;

      paymentIntentRepository.findOne.mockResolvedValue(intent);

      const result = await service.getIntent(intentId);

      expect(result).toEqual(intent);
      expect(paymentIntentRepository.findOne).toHaveBeenCalledWith(intentId);
    });

    it('should throw NotFoundException when intent not found', async () => {
      const intentId = 'non_existent';

      paymentIntentRepository.findOne.mockResolvedValue(null);

      await expect(service.getIntent(intentId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('confirmIntent', () => {
    it('should confirm intent successfully', async () => {
      const intentId = 'intent_123';
      const request = {
        providerPayload: {
          status: 'succeeded',
          transaction_id: 'provider_txn_123',
        },
      };

      const intent = new PaymentIntentEntity();
      intent.id = intentId;
      intent.order_reference = 'order_123';
      intent.amount = 10000;
      intent.currency = 'YER';
      intent.customer_id = 'customer_123';
      intent.status = PaymentIntentStatus.REQUIRES_PAYMENT_METHOD;

      const account = new AccountEntity();
      account.id = 'account_123';

      paymentIntentRepository.findOne.mockResolvedValue(intent);
      accountService.getOrCreateAccount.mockResolvedValue(account);
      paymentIntentRepository.updateStatus.mockResolvedValue(intent);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logPaymentIntent.mockResolvedValue(undefined);

      const result = await service.confirmIntent(intentId, request, 'idempotency_123');

      expect(result.status).toBe(PaymentIntentStatus.SUCCEEDED);
      expect(ledgerEngine.post).toHaveBeenCalled();
      expect(auditLogger.logPaymentIntent).toHaveBeenCalled();
    });

    it('should throw NotFoundException when intent not found', async () => {
      const intentId = 'non_existent';
      const request = {
        providerPayload: { status: 'succeeded' },
      };

      paymentIntentRepository.findOne.mockResolvedValue(null);

      await expect(service.confirmIntent(intentId, request, 'idempotency_123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('captureAdjust', () => {
    it('should adjust capture amount successfully', async () => {
      const intentId = 'intent_123';
      const request = {
        deltaAmount: 1000,
        reasonCode: 'tip',
        notes: 'Customer tip',
      };

      const intent = new PaymentIntentEntity();
      intent.id = intentId;
      intent.order_reference = 'order_123';
      intent.amount = 10000;
      intent.currency = 'YER';
      intent.customer_id = 'customer_123';
      intent.status = PaymentIntentStatus.SUCCEEDED;

      const account = new AccountEntity();
      account.id = 'account_123';

      paymentIntentRepository.findOne.mockResolvedValue(intent);
      accountService.getOrCreateAccount.mockResolvedValue(account);
      paymentIntentRepository.updateCaptureAmount.mockResolvedValue(intent);
      ledgerEngine.post.mockResolvedValue([]);
      auditLogger.logPaymentIntent.mockResolvedValue(undefined);

      const result = await service.captureAdjust(intentId, request, 'idempotency_123');

      expect(result).toEqual(intent);
      expect(paymentIntentRepository.updateCaptureAmount).toHaveBeenCalledWith(
        intentId,
        request.deltaAmount,
      );
      expect(ledgerEngine.post).toHaveBeenCalled();
    });

    it('should throw BadRequestException when intent is not succeeded', async () => {
      const intentId = 'intent_123';
      const request = {
        deltaAmount: 1000,
        reasonCode: 'tip',
      };

      const intent = new PaymentIntentEntity();
      intent.id = intentId;
      intent.status = PaymentIntentStatus.REQUIRES_PAYMENT_METHOD;

      paymentIntentRepository.findOne.mockResolvedValue(intent);

      await expect(service.captureAdjust(intentId, request, 'idempotency_123')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.captureAdjust(intentId, request, 'idempotency_123')).rejects.toThrow(
        'Can only adjust capture amount for succeeded intents',
      );
    });
  });
});
