import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/core';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { AccountService } from './account.service';
import { LedgerEngine } from './ledger-engine.service';
import { BalanceService } from './balance.service';
import { AuditLoggerService } from './audit-logger.service';
import { LoggerService } from '@core/services/logger.service';
import {
  SubscriptionEntity,
  SubscriptionStatus,
  SubscriptionBillingCycle,
  SubscriptionPaymentMethod,
} from '../../infrastructure/entities/subscription.entity';
import {
  SubscriptionInvoiceEntity,
  InvoiceStatus,
  InvoicePaymentMethod,
} from '../../infrastructure/entities/subscription-invoice.entity';
import { SubscriptionRepository } from '../../infrastructure/repositories/subscription.repository';
import { SubscriptionInvoiceRepository } from '../../infrastructure/repositories/subscription-invoice.repository';
import { AccountType } from '../../infrastructure/entities/account.entity';

describe('SubscriptionService', () => {
  let service: SubscriptionService;
  let subscriptionRepo: jest.Mocked<SubscriptionRepository>;
  let invoiceRepo: jest.Mocked<SubscriptionInvoiceRepository>;
  let em: jest.Mocked<EntityManager>;
  let accountService: jest.Mocked<AccountService>;
  let ledgerEngine: jest.Mocked<LedgerEngine>;
  let balanceService: jest.Mocked<BalanceService>;
  let configService: jest.Mocked<ConfigService>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<AuditLoggerService>;

  beforeEach(async () => {
    const mockSubscriptionRepo = {
      findByPartnerId: jest.fn(),
      findActiveByPartnerId: jest.fn(),
      findPendingRenewal: jest.fn(),
      findExpired: jest.fn(),
      findOne: jest.fn(),
      persistAndFlush: jest.fn(),
    };

    const mockInvoiceRepo = {
      findByPartnerId: jest.fn(),
      findBySubscriptionId: jest.fn(),
      findPendingInvoices: jest.fn(),
      findByInvoiceNumber: jest.fn(),
      generateInvoiceNumber: jest.fn(),
      findOne: jest.fn(),
      persistAndFlush: jest.fn(),
    };

    const mockEm = {
      persist: jest.fn(),
      persistAndFlush: jest.fn(),
      flush: jest.fn(),
    };

    const mockAccountService = {
      getAccountByOwnerAndType: jest.fn(),
      createAccount: jest.fn(),
    };

    const mockLedgerEngine = {
      post: jest.fn(),
    };

    const mockBalanceService = {
      getBalance: jest.fn(),
    };

    const mockConfigService = {
      get: jest.fn((key: string, defaultValue?: string) => {
        if (key === 'VAR_PARTNER_PRO_FEE_YER') return '50000';
        if (key === 'VAR_PARTNER_PRO_PLUS_FEE_YER') return '80000';
        return defaultValue || '';
      }),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const mockAuditLogger = {
      logSubscriptionCheckout: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionService,
        {
          provide: getRepositoryToken(SubscriptionEntity),
          useValue: mockSubscriptionRepo,
        },
        {
          provide: getRepositoryToken(SubscriptionInvoiceEntity),
          useValue: mockInvoiceRepo,
        },
        {
          provide: EntityManager,
          useValue: mockEm,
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
          provide: BalanceService,
          useValue: mockBalanceService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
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

    service = module.get<SubscriptionService>(SubscriptionService);
    subscriptionRepo = module.get(getRepositoryToken(SubscriptionEntity));
    invoiceRepo = module.get(getRepositoryToken(SubscriptionInvoiceEntity));
    em = module.get(EntityManager);
    accountService = module.get(AccountService);
    ledgerEngine = module.get(LedgerEngine);
    balanceService = module.get(BalanceService);
    configService = module.get(ConfigService);
    logger = module.get(LoggerService);
    auditLogger = module.get(AuditLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getPlans', () => {
    it('should return plans with runtime variables', async () => {
      const plans = await service.getPlans();

      expect(plans).toBeDefined();
      expect(plans.length).toBeGreaterThan(0);
      expect(plans.find((p) => p.code === 'partner_pro')).toBeDefined();

      const proPlan = plans.find((p) => p.code === 'partner_pro');
      expect(proPlan?.price.amount).toBe('50000'); // From runtime variable
    });
  });

  describe('getStatus', () => {
    it('should return default free plan when no subscription exists', async () => {
      subscriptionRepo.findActiveByPartnerId.mockResolvedValue(null);

      const status = await service.getStatus('partner_123');

      expect(status.plan_code).toBe('partner_free');
      expect(status.status).toBe('active');
    });

    it('should return subscription status when exists', async () => {
      const subscription = new SubscriptionEntity();
      subscription.id = 'sub_123';
      subscription.partner_id = 'partner_123';
      subscription.plan_code = 'partner_pro';
      subscription.plan_name = 'Partner Pro';
      subscription.status = SubscriptionStatus.ACTIVE;
      subscription.start_date = new Date();
      subscription.end_date = new Date();
      subscription.commission_config = {
        base_commission_pct: 8,
        default_commission_pct_without_plan: 12,
        commission_discount_pct: 4,
      };

      subscriptionRepo.findActiveByPartnerId.mockResolvedValue(subscription);

      const status = await service.getStatus('partner_123');

      expect(status.plan_code).toBe('partner_pro');
      expect(status.status).toBe('active');
      expect(status.commission_effect?.base_commission_pct).toBe(8);
    });
  });

  describe('checkout', () => {
    const partnerId = 'partner_123';
    const request = {
      plan_code: 'partner_pro',
      billing_cycle: 'monthly' as const,
      payment_method: 'wallet_balance' as const,
    };
    const idempotencyKey = 'idempotency_123';

    it('should throw NotFoundException when plan not found', async () => {
      configService.get.mockReturnValue('0'); // Make plan not found

      await expect(
        service.checkout(partnerId, { ...request, plan_code: 'invalid_plan' }, idempotencyKey),
      ).rejects.toThrow(NotFoundException);
    });

    it('should create subscription and invoice for wallet_balance payment', async () => {
      // Setup mocks
      const mockAccount = {
        id: 'account_123',
        account_type: AccountType.PARTNER,
        owner_id: partnerId,
      };
      const mockBalance = { balance: 100000 };

      accountService.getAccountByOwnerAndType.mockResolvedValue(mockAccount as any);
      accountService.createAccount.mockResolvedValue(mockAccount as any);
      balanceService.getBalance.mockResolvedValue(mockBalance as any);
      subscriptionRepo.findByPartnerId.mockResolvedValue(null);
      invoiceRepo.generateInvoiceNumber.mockResolvedValue('INV-202501-000001');
      ledgerEngine.post.mockResolvedValue(undefined);
      em.persist.mockResolvedValue(undefined);
      em.persistAndFlush.mockResolvedValue(undefined);

      const status = await service.checkout(partnerId, request, idempotencyKey);

      expect(status.plan_code).toBe('partner_pro');
      expect(status.status).toBe('active');
      expect(subscriptionRepo.findByPartnerId).toHaveBeenCalledWith(partnerId);
      expect(em.persist).toHaveBeenCalled();
      expect(ledgerEngine.post).toHaveBeenCalled();
    });

    it('should create subscription with pending invoice for settlement_deduction payment', async () => {
      const mockAccount = {
        id: 'account_123',
        account_type: AccountType.PARTNER,
        owner_id: partnerId,
      };

      accountService.getAccountByOwnerAndType.mockResolvedValue(mockAccount as any);
      subscriptionRepo.findByPartnerId.mockResolvedValue(null);
      invoiceRepo.generateInvoiceNumber.mockResolvedValue('INV-202501-000001');
      em.persist.mockResolvedValue(undefined);
      em.persistAndFlush.mockResolvedValue(undefined);

      const status = await service.checkout(
        partnerId,
        { ...request, payment_method: 'settlement_deduction' },
        idempotencyKey,
      );

      expect(status.plan_code).toBe('partner_pro');
      expect(status.status).toBe('active');
      expect(ledgerEngine.post).not.toHaveBeenCalled(); // No immediate payment
    });

    it('should throw BadRequestException when insufficient wallet balance', async () => {
      const mockAccount = {
        id: 'account_123',
        account_type: AccountType.PARTNER,
        owner_id: partnerId,
      };
      const mockBalance = { balance: 1000 }; // Insufficient

      accountService.getAccountByOwnerAndType.mockResolvedValue(mockAccount as any);
      balanceService.getBalance.mockResolvedValue(mockBalance as any);
      subscriptionRepo.findByPartnerId.mockResolvedValue(null);
      invoiceRepo.generateInvoiceNumber.mockResolvedValue('INV-202501-000001');

      await expect(service.checkout(partnerId, request, idempotencyKey)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should cancel existing subscription before creating new one', async () => {
      const existingSubscription = new SubscriptionEntity();
      existingSubscription.id = 'sub_old';
      existingSubscription.partner_id = partnerId;
      existingSubscription.status = SubscriptionStatus.ACTIVE;

      const mockAccount = {
        id: 'account_123',
        account_type: AccountType.PARTNER,
        owner_id: partnerId,
      };
      const mockBalance = { balance: 100000 };

      subscriptionRepo.findByPartnerId.mockResolvedValue(existingSubscription);
      accountService.getAccountByOwnerAndType.mockResolvedValue(mockAccount as any);
      balanceService.getBalance.mockResolvedValue(mockBalance as any);
      invoiceRepo.generateInvoiceNumber.mockResolvedValue('INV-202501-000001');
      ledgerEngine.post.mockResolvedValue(undefined);
      em.persistAndFlush.mockResolvedValue(undefined);
      em.persist.mockResolvedValue(undefined);

      await service.checkout(partnerId, request, idempotencyKey);

      expect(existingSubscription.status).toBe(SubscriptionStatus.CANCELLED);
      expect(existingSubscription.cancelled_at).toBeDefined();
    });
  });

  describe('cancelSubscription', () => {
    it('should throw NotFoundException when no active subscription exists', async () => {
      subscriptionRepo.findActiveByPartnerId.mockResolvedValue(null);

      await expect(service.cancelSubscription('partner_123', 'Reason', true)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should cancel subscription at period end', async () => {
      const subscription = new SubscriptionEntity();
      subscription.id = 'sub_123';
      subscription.partner_id = 'partner_123';
      subscription.status = SubscriptionStatus.ACTIVE;
      subscription.auto_renew = true;

      subscriptionRepo.findActiveByPartnerId.mockResolvedValue(subscription);
      em.persistAndFlush.mockResolvedValue(undefined);

      const result = await service.cancelSubscription('partner_123', 'Reason', true);

      expect(result.auto_renew).toBe(false);
      expect(result.cancellation_reason).toBe('Reason');
      expect(result.status).toBe(SubscriptionStatus.ACTIVE); // Still active until period end
    });

    it('should cancel subscription immediately', async () => {
      const subscription = new SubscriptionEntity();
      subscription.id = 'sub_123';
      subscription.partner_id = 'partner_123';
      subscription.status = SubscriptionStatus.ACTIVE;
      subscription.auto_renew = true;

      subscriptionRepo.findActiveByPartnerId.mockResolvedValue(subscription);
      em.persistAndFlush.mockResolvedValue(undefined);

      const result = await service.cancelSubscription('partner_123', 'Reason', false);

      expect(result.status).toBe(SubscriptionStatus.CANCELLED);
      expect(result.cancelled_at).toBeDefined();
      expect(result.end_date).toBeDefined();
    });
  });

  describe('getInvoices', () => {
    it('should return invoices with pagination', async () => {
      const mockInvoices = {
        items: [
          {
            id: 'inv_1',
            invoice_number: 'INV-202501-000001',
            partner_id: 'partner_123',
          },
        ],
        next_cursor: 'inv_2',
      };

      invoiceRepo.findByPartnerId.mockResolvedValue(mockInvoices as any);

      const result = await service.getInvoices('partner_123', 50, undefined);

      expect(result.items).toBeDefined();
      expect(result.items.length).toBe(1);
      expect(result.next_cursor).toBe('inv_2');
    });
  });

  describe('processInvoicePayment', () => {
    it('should throw NotFoundException when invoice not found', async () => {
      invoiceRepo.findOne.mockResolvedValue(null);

      await expect(
        service.processInvoicePayment('inv_123', InvoicePaymentMethod.WALLET_BALANCE),
      ).rejects.toThrow(NotFoundException);
    });

    it('should process payment and update invoice status', async () => {
      const invoice = new SubscriptionInvoiceEntity();
      invoice.id = 'inv_123';
      invoice.subscription_id = 'sub_123';
      invoice.partner_id = 'partner_123';
      invoice.amount = 50000;
      invoice.currency = 'YER';
      invoice.status = InvoiceStatus.PENDING;

      const subscription = new SubscriptionEntity();
      subscription.id = 'sub_123';
      subscription.partner_id = 'partner_123';
      subscription.payment_method = SubscriptionPaymentMethod.WALLET_BALANCE;

      const mockAccount = {
        id: 'account_123',
        account_type: AccountType.PARTNER,
      };
      const mockBalance = { balance: 100000 };

      invoiceRepo.findOne.mockResolvedValue(invoice);
      subscriptionRepo.findOne.mockResolvedValue(subscription);
      accountService.getAccountByOwnerAndType.mockResolvedValue(mockAccount as any);
      balanceService.getBalance.mockResolvedValue(mockBalance as any);
      accountService.createAccount.mockResolvedValue({
        id: 'platform_account',
        account_type: AccountType.PLATFORM,
      } as any);
      ledgerEngine.post.mockResolvedValue(undefined);
      em.persistAndFlush.mockResolvedValue(undefined);

      const result = await service.processInvoicePayment(
        'inv_123',
        InvoicePaymentMethod.WALLET_BALANCE,
      );

      expect(result.status).toBe(InvoiceStatus.PAID);
      expect(result.paid_amount).toBe(50000);
      expect(result.paid_at).toBeDefined();
      expect(ledgerEngine.post).toHaveBeenCalled();
    });

    it('should return invoice if already paid (idempotent)', async () => {
      const invoice = new SubscriptionInvoiceEntity();
      invoice.id = 'inv_123';
      invoice.status = InvoiceStatus.PAID;
      invoice.paid_amount = 50000;

      invoiceRepo.findOne.mockResolvedValue(invoice);

      const result = await service.processInvoicePayment(
        'inv_123',
        InvoicePaymentMethod.WALLET_BALANCE,
      );

      expect(result.status).toBe(InvoiceStatus.PAID);
      expect(ledgerEngine.post).not.toHaveBeenCalled(); // No duplicate payment
    });

    it('should throw BadRequestException when insufficient balance', async () => {
      const invoice = new SubscriptionInvoiceEntity();
      invoice.id = 'inv_123';
      invoice.subscription_id = 'sub_123';
      invoice.partner_id = 'partner_123';
      invoice.amount = 50000;
      invoice.status = InvoiceStatus.PENDING;

      const subscription = new SubscriptionEntity();
      subscription.id = 'sub_123';
      subscription.partner_id = 'partner_123';

      const mockAccount = {
        id: 'account_123',
        account_type: AccountType.PARTNER,
      };
      const mockBalance = { balance: 1000 }; // Insufficient

      invoiceRepo.findOne.mockResolvedValue(invoice);
      subscriptionRepo.findOne.mockResolvedValue(subscription);
      accountService.getAccountByOwnerAndType.mockResolvedValue(mockAccount as any);
      balanceService.getBalance.mockResolvedValue(mockBalance as any);

      await expect(
        service.processInvoicePayment('inv_123', InvoicePaymentMethod.WALLET_BALANCE),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('processRenewals', () => {
    it('should process pending renewals', async () => {
      const subscription = new SubscriptionEntity();
      subscription.id = 'sub_123';
      subscription.partner_id = 'partner_123';
      subscription.plan_code = 'partner_pro';
      subscription.plan_name = 'Partner Pro';
      subscription.billing_cycle = SubscriptionBillingCycle.MONTHLY;
      subscription.price_amount = 50000;
      subscription.currency = 'YER';
      subscription.payment_method = SubscriptionPaymentMethod.WALLET_BALANCE;
      subscription.start_date = new Date();
      subscription.next_billing_date = new Date(Date.now() - 86400000); // Yesterday

      subscriptionRepo.findPendingRenewal.mockResolvedValue([subscription]);
      invoiceRepo.generateInvoiceNumber.mockResolvedValue('INV-202501-000002');
      invoiceRepo.findPendingInvoices.mockResolvedValue([]);
      balanceService.getBalance.mockResolvedValue({ balance: 100000 } as any);
      accountService.getAccountByOwnerAndType
        .mockResolvedValueOnce({ id: 'account_123' } as any)
        .mockResolvedValueOnce({ id: 'platform_account' } as any);
      accountService.createAccount.mockResolvedValue({ id: 'platform_account' } as any);
      ledgerEngine.post.mockResolvedValue(undefined);
      em.persistAndFlush.mockResolvedValue(undefined);
      em.flush.mockResolvedValue(undefined);

      const result = await service.processRenewals();

      expect(result.processed).toBe(1);
      expect(result.failed).toBe(0);
      expect(invoiceRepo.generateInvoiceNumber).toHaveBeenCalled();
    });

    it('should handle failed renewals gracefully', async () => {
      const subscription = new SubscriptionEntity();
      subscription.id = 'sub_123';
      subscription.partner_id = 'partner_123';
      subscription.next_billing_date = new Date(Date.now() - 86400000);

      subscriptionRepo.findPendingRenewal.mockResolvedValue([subscription]);
      invoiceRepo.generateInvoiceNumber.mockRejectedValue(new Error('Database error'));
      invoiceRepo.findPendingInvoices.mockResolvedValue([]);
      em.flush.mockResolvedValue(undefined);

      const result = await service.processRenewals();

      expect(result.processed).toBe(0);
      expect(result.failed).toBe(1);
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('calculatePrice', () => {
    it('should calculate monthly price correctly', () => {
      const plan = {
        code: 'partner_pro',
        name: 'Partner Pro',
        name_ar: 'شريك مميز',
        price: { amount: '50000', currency: 'YER' },
        billing_cycle: 'monthly' as const,
        benefits: [],
      };

      const price = (service as any).calculatePrice(plan, 'monthly');
      expect(price).toBe(50000);
    });

    it('should calculate quarterly price with discount', () => {
      const plan = {
        code: 'partner_pro',
        name: 'Partner Pro',
        name_ar: 'شريك مميز',
        price: { amount: '50000', currency: 'YER' },
        billing_cycle: 'monthly' as const,
        benefits: [],
      };

      const price = (service as any).calculatePrice(plan, 'quarterly');
      expect(price).toBe(135000); // 50000 * 3 * 0.9
    });

    it('should calculate yearly price with discount', () => {
      const plan = {
        code: 'partner_pro',
        name: 'Partner Pro',
        name_ar: 'شريك مميز',
        price: { amount: '50000', currency: 'YER' },
        billing_cycle: 'monthly' as const,
        benefits: [],
      };

      const price = (service as any).calculatePrice(plan, 'yearly');
      expect(price).toBe(480000); // 50000 * 12 * 0.8
    });
  });
});
