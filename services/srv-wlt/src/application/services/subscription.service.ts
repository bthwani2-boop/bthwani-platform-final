import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/core';
import { AccountService } from './account.service';
import { LedgerEngine } from './ledger-engine.service';
import { BalanceService } from './balance.service';
import { ConfigService } from '@nestjs/config';
import { AccountType, AccountEntity } from '../../infrastructure/entities/account.entity';
import { EntryType, EntryCategory } from '../../infrastructure/entities/journal-entry.entity';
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
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';

export interface SubscriptionPlan {
  code: string;
  name: string;
  name_ar: string;
  price: { amount: string; currency: string };
  billing_cycle: 'monthly' | 'quarterly' | 'yearly';
  benefits: string[];
  commission_discount_pct?: number;
  base_commission_pct?: number;
  default_commission_pct_without_plan?: number;
  listing_rank_boost?: number;
  featured_badge?: boolean;
  access_to_shared_coupons?: boolean;
  access_to_marketing_tools?: boolean;
}

export interface PartnerSubscriptionStatusView {
  plan_code: string;
  plan_name: string;
  status: 'active' | 'expired' | 'cancelled';
  start_date: Date;
  end_date?: Date;
  commission_effect?: {
    base_commission_pct?: number;
    default_commission_pct_without_plan?: number;
    commission_discount_pct?: number;
  };
}

export interface SubscriptionCheckoutRequest {
  plan_code: string;
  billing_cycle: 'monthly' | 'quarterly' | 'yearly';
  payment_method?: 'settlement_deduction' | 'wallet_balance';
}

@Injectable()
export class SubscriptionService {
  private readonly plans: SubscriptionPlan[] = [
    {
      code: 'partner_free',
      name: 'Free Plan',
      name_ar: 'الخطة المجانية',
      price: { amount: '0', currency: 'YER' },
      billing_cycle: 'monthly',
      benefits: ['Standard commission rates', 'Basic reports', 'Standard support'],
    },
    {
      code: 'partner_pro',
      name: 'Partner Pro',
      name_ar: 'شريك مميز',
      price: { amount: '0', currency: 'YER' }, // TODO: Set actual price
      billing_cycle: 'monthly',
      benefits: [
        'Commission discount',
        'Priority listing',
        'Featured badge',
        'Extended reports',
        'Priority support',
      ],
      commission_discount_pct: 4, // Example: 8% instead of 12%
      base_commission_pct: 8,
      default_commission_pct_without_plan: 12,
      listing_rank_boost: 20,
      featured_badge: true,
      access_to_shared_coupons: true,
      access_to_marketing_tools: true,
    },
    {
      code: 'partner_pro_plus',
      name: 'Partner Pro+',
      name_ar: 'شريك مميز+',
      price: { amount: '0', currency: 'YER' }, // TODO: Set actual price
      billing_cycle: 'monthly',
      benefits: ['All Pro benefits', 'Shared marketing campaigns', 'Performance consulting'],
      commission_discount_pct: 6, // Example: 6% instead of 12%
      base_commission_pct: 6,
      default_commission_pct_without_plan: 12,
      listing_rank_boost: 30,
      featured_badge: true,
      access_to_shared_coupons: true,
      access_to_marketing_tools: true,
    },
  ];

  constructor(
    @InjectRepository(SubscriptionEntity)
    private readonly subscriptionRepo: SubscriptionRepository,
    @InjectRepository(SubscriptionInvoiceEntity)
    private readonly invoiceRepo: SubscriptionInvoiceRepository,
    private readonly em: EntityManager,
    private readonly accountService: AccountService,
    private readonly ledgerEngine: LedgerEngine,
    private readonly balanceService: BalanceService,
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  async getPlans(): Promise<SubscriptionPlan[]> {
    // Apply runtime variables for prices
    return this.plans.map((plan) => {
      if (plan.code === 'partner_pro') {
        const price = this.configService.get<string>('VAR_PARTNER_PRO_FEE_YER', '0');
        return { ...plan, price: { amount: price, currency: 'YER' } };
      }
      if (plan.code === 'partner_pro_plus') {
        const price = this.configService.get<string>('VAR_PARTNER_PRO_PLUS_FEE_YER', '0');
        return { ...plan, price: { amount: price, currency: 'YER' } };
      }
      return plan;
    });
  }

  async getStatus(partnerId: string): Promise<PartnerSubscriptionStatusView> {
    const subscription = await this.subscriptionRepo.findActiveByPartnerId(partnerId);

    if (!subscription) {
      // Return default free plan
      return {
        plan_code: 'partner_free',
        plan_name: 'Free Plan',
        status: 'active',
        start_date: new Date(),
        commission_effect: {
          base_commission_pct: 12,
          default_commission_pct_without_plan: 12,
        },
      };
    }

    return {
      plan_code: subscription.plan_code,
      plan_name: subscription.plan_name,
      status: subscription.status as 'active' | 'expired' | 'cancelled',
      start_date: subscription.start_date,
      end_date: subscription.end_date,
      commission_effect: subscription.commission_config,
    };
  }

  async checkout(
    partnerId: string,
    request: SubscriptionCheckoutRequest,
    idempotencyKey: string,
  ): Promise<PartnerSubscriptionStatusView> {
    // Helper function to map subscription payment method to invoice payment method
    const mapToInvoicePaymentMethod = (method: SubscriptionPaymentMethod): InvoicePaymentMethod => {
      switch (method) {
        case SubscriptionPaymentMethod.WALLET_BALANCE:
          return InvoicePaymentMethod.WALLET_BALANCE;
        case SubscriptionPaymentMethod.SETTLEMENT_DEDUCTION:
          return InvoicePaymentMethod.SETTLEMENT_DEDUCTION;
        default:
          return InvoicePaymentMethod.WALLET_BALANCE;
      }
    };
    const plan = (await this.getPlans()).find((p) => p.code === request.plan_code);
    if (!plan) {
      throw new NotFoundException(`Plan not found: ${request.plan_code}`);
    }

    // Get or create partner account
    let account = await this.accountService.getAccountByOwnerAndType(
      partnerId,
      AccountType.PARTNER,
    );
    if (!account) {
      account = await this.accountService.createAccount({
        accountType: AccountType.PARTNER,
        ownerId: partnerId,
        serviceRef: 'GLOBAL',
        attributes: {
          currency: 'YER',
        } as Record<string, unknown>,
      });
    }

    // Calculate price based on billing cycle
    const price = this.calculatePrice(plan, request.billing_cycle);
    const paymentMethod = (request.payment_method ||
      'settlement_deduction') as SubscriptionPaymentMethod;

    // Cancel or update existing subscription if any
    const existingSubscription = await this.subscriptionRepo.findByPartnerId(partnerId);
    if (existingSubscription && existingSubscription.status === 'active') {
      // Cancel existing subscription (graceful transition)
      existingSubscription.status = 'cancelled';
      existingSubscription.cancelled_at = new Date();
      await this.em.persistAndFlush(existingSubscription);
    }

    // Create subscription entity
    const startDate = new Date();
    const endDate = this.calculateEndDate(request.billing_cycle);
    const nextBillingDate = this.calculateNextBillingDate(request.billing_cycle, startDate);

    const subscription = new SubscriptionEntity();
    subscription.partner_id = partnerId;
    subscription.plan_code = plan.code;
    subscription.plan_name = plan.name;
    subscription.plan_name_ar = plan.name_ar;
    subscription.billing_cycle = request.billing_cycle as SubscriptionBillingCycle;
    subscription.price_amount = price;
    subscription.currency = 'YER';
    subscription.status = 'active';
    subscription.payment_method = paymentMethod;
    subscription.start_date = startDate;
    subscription.end_date = endDate;
    subscription.next_billing_date = nextBillingDate;
    subscription.plan_benefits = plan.benefits;
    subscription.commission_config = {
      base_commission_pct: plan.base_commission_pct,
      default_commission_pct_without_plan: plan.default_commission_pct_without_plan,
      commission_discount_pct: plan.commission_discount_pct,
    };
    subscription.auto_renew = true;
    subscription.metadata = {
      idempotency_key: idempotencyKey,
    };

    await this.em.persist(subscription);

    // Create initial invoice
    const invoice = await this.createInvoice(subscription, idempotencyKey);

    // Process payment based on method
    if (paymentMethod === SubscriptionPaymentMethod.WALLET_BALANCE) {
      await this.processInvoicePayment(invoice.id, mapToInvoicePaymentMethod(SubscriptionPaymentMethod.WALLET_BALANCE));
    } else {
      // For settlement_deduction, invoice remains pending until settlement
      invoice.status = InvoiceStatus.PENDING;
      invoice.due_date = nextBillingDate;
      await this.em.persistAndFlush(invoice);
    }

    // Audit log
    const auditParams = {
      partnerId,
      planCode: plan.code,
      billingCycle: request.billing_cycle,
      paymentMethod: paymentMethod,
      idempotencyKey,
    };
    await this.auditLogger.logSubscriptionCheckout(auditParams);

    return {
      plan_code: subscription.plan_code,
      plan_name: subscription.plan_name,
      status: subscription.status as 'active' | 'expired' | 'cancelled',
      start_date: subscription.start_date,
      end_date: subscription.end_date,
      commission_effect: subscription.commission_config,
    };
  }

  async createInvoice(
    subscription: SubscriptionEntity,
    idempotencyKey: string,
  ): Promise<SubscriptionInvoiceEntity> {
    const invoiceNumber = await this.invoiceRepo.generateInvoiceNumber();
    const periodStart = subscription.last_billed_date || subscription.start_date;
    const periodEnd =
      subscription.next_billing_date ||
      this.calculateNextBillingDate(subscription.billing_cycle, periodStart);

    const invoice = new SubscriptionInvoiceEntity();
    invoice.subscription_id = subscription.id;
    invoice.partner_id = subscription.partner_id;
    invoice.invoice_number = invoiceNumber;
    invoice.period_start = periodStart;
    invoice.period_end = periodEnd;
    invoice.amount = subscription.price_amount;
    invoice.currency = subscription.currency;
    invoice.status = InvoiceStatus.DRAFT;
    invoice.payment_method = mapToInvoicePaymentMethod(subscription.payment_method);
    invoice.due_date = periodEnd;
    invoice.description = `اشتراك ${subscription.plan_name_ar || subscription.plan_name} - ${this.formatPeriod(periodStart, periodEnd)}`;
    invoice.line_items = [
      {
        description: subscription.plan_name_ar || subscription.plan_name,
        amount: subscription.price_amount,
        quantity: 1,
      },
    ];
    invoice.metadata = {
      plan_code: subscription.plan_code,
      billing_cycle: subscription.billing_cycle,
      idempotency_key: idempotencyKey,
    };

    await this.em.persistAndFlush(invoice);
    return invoice;
  }

  async processInvoicePayment(
    invoiceId: string,
    paymentMethod: InvoicePaymentMethod,
  ): Promise<SubscriptionInvoiceEntity> {
    const invoice = await this.invoiceRepo.findOne(invoiceId);
    if (!invoice) {
      throw new NotFoundException(`Invoice not found: ${invoiceId}`);
    }

    if (invoice.status === InvoiceStatus.PAID) {
      return invoice; // Idempotent
    }

    const subscription = await this.subscriptionRepo.findOne(invoice.subscription_id);
    if (!subscription) {
      throw new NotFoundException(`Subscription not found: ${invoice.subscription_id}`);
    }

    if (paymentMethod === InvoicePaymentMethod.WALLET_BALANCE) {
      const account = await this.accountService.getAccountByOwnerAndType(
        invoice.partner_id,
        AccountType.PARTNER,
      );
      if (!account) {
        throw new NotFoundException(`Partner account not found: ${invoice.partner_id}`);
      }

      const balance = await this.balanceService.getBalance(account.id);
      if (balance.balance < invoice.amount) {
        throw new BadRequestException('Insufficient wallet balance');
      }

      // Get or create platform account
      let platformAccount = await this.accountService.getAccountByOwnerAndType(
        'platform',
        AccountType.PLATFORM,
      );
      if (!platformAccount) {
        platformAccount = await this.accountService.createAccount({
          accountType: AccountType.PLATFORM,
          ownerId: 'platform',
          serviceRef: 'GLOBAL',
          attributes: { currency: 'YER' } as Record<string, unknown>,
        });
      }

      // Post ledger entries
      const transactionRef = `invoice_${invoice.id}`;
      await this.ledgerEngine.post({
        transactionRef,
        entries: [
          {
            accountId: account.id,
            entryType: EntryType.DEBIT,
            category: EntryCategory.SUBSCRIPTION_FEE,
            amount: invoice.amount,
            currency: invoice.currency,
            serviceRef: 'GLOBAL',
            description: invoice.description || `Subscription fee payment`,
            metadata: {
              invoice_id: invoice.id,
              invoice_number: invoice.invoice_number,
              subscription_id: subscription.id,
              plan_code: subscription.plan_code,
            },
          },
          {
            accountId: platformAccount.id,
            entryType: EntryType.CREDIT,
            category: EntryCategory.REVENUE,
            amount: invoice.amount,
            currency: invoice.currency,
            serviceRef: 'GLOBAL',
            description: `Subscription revenue from partner ${invoice.partner_id}`,
            metadata: {
              invoice_id: invoice.id,
              invoice_number: invoice.invoice_number,
              subscription_id: subscription.id,
              plan_code: subscription.plan_code,
            },
          },
        ],
      });

      invoice.status = InvoiceStatus.PAID;
      invoice.paid_amount = invoice.amount;
      invoice.paid_at = new Date();
      invoice.ledger_transaction_id = transactionRef;
      invoice.payment_reference = transactionRef;

      // Update subscription
      subscription.last_billed_date = invoice.period_end;
    }

    await this.em.persistAndFlush([invoice, subscription]);
    return invoice;
  }

  private calculatePrice(plan: SubscriptionPlan, billingCycle: string): number {
    const basePrice = parseInt(plan.price.amount, 10);
    switch (billingCycle) {
      case 'monthly':
        return basePrice;
      case 'quarterly':
        return basePrice * 3 * 0.9; // 10% discount
      case 'yearly':
        return basePrice * 12 * 0.8; // 20% discount
      default:
        return basePrice;
    }
  }

  private calculateEndDate(billingCycle: string): Date {
    const endDate = new Date();
    switch (billingCycle) {
      case 'monthly':
        endDate.setMonth(endDate.getMonth() + 1);
        break;
      case 'quarterly':
        endDate.setMonth(endDate.getMonth() + 3);
        break;
      case 'yearly':
        endDate.setFullYear(endDate.getFullYear() + 1);
        break;
    }
    return endDate;
  }

  private calculateNextBillingDate(billingCycle: string, fromDate: Date): Date {
    const nextDate = new Date(fromDate);
    switch (billingCycle) {
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case 'quarterly':
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
      case 'yearly':
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
    }
    return nextDate;
  }

  private formatPeriod(start: Date, end: Date): string {
    const startStr = start.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const endStr = end.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return `${startStr} - ${endStr}`;
  }

  async cancelSubscription(
    partnerId: string,
    reason?: string,
    cancelAtPeriodEnd: boolean = true,
  ): Promise<SubscriptionEntity> {
    const subscription = await this.subscriptionRepo.findActiveByPartnerId(partnerId);
    if (!subscription) {
      throw new NotFoundException(`Active subscription not found for partner: ${partnerId}`);
    }

    if (cancelAtPeriodEnd) {
      // Cancel at end of current period
      subscription.auto_renew = false;
      subscription.cancellation_reason = reason;
      subscription.metadata = {
        ...subscription.metadata,
        cancel_at_period_end: true,
      };
    } else {
      // Cancel immediately
      subscription.status = 'cancelled';
      subscription.cancelled_at = new Date();
      subscription.auto_renew = false;
      subscription.cancellation_reason = reason;
      subscription.end_date = new Date();
    }

    await this.em.persistAndFlush(subscription);
    return subscription;
  }

  async getInvoices(
    partnerId: string,
    limit: number = 50,
    cursor?: string,
  ): Promise<{ items: SubscriptionInvoiceEntity[]; next_cursor?: string }> {
    return this.invoiceRepo.findByPartnerId(partnerId, limit, cursor);
  }

  async getInvoice(invoiceId: string): Promise<SubscriptionInvoiceEntity> {
    const invoice = await this.invoiceRepo.findOne(invoiceId);
    if (!invoice) {
      throw new NotFoundException(`Invoice not found: ${invoiceId}`);
    }
    return invoice;
  }

  async processRenewals(): Promise<{ processed: number; failed: number }> {
    const now = new Date();
    const subscriptions = await this.subscriptionRepo.findPendingRenewal(now);

    let processed = 0;
    let failed = 0;

    for (const subscription of subscriptions) {
      try {
        await this.renewSubscription(subscription);
        processed++;
      } catch (error) {
        this.logger.error(
          'Failed to renew subscription ' +
            JSON.stringify({
              subscriptionId: subscription.id,
              partnerId: subscription.partner_id,
              error: error.message,
            }),
        );
        failed++;

        // Mark invoice as overdue if payment fails
        const pendingInvoices = await this.invoiceRepo.findPendingInvoices(subscription.partner_id);
        for (const invoice of pendingInvoices) {
          if (invoice.due_date && invoice.due_date < now) {
            invoice.status = InvoiceStatus.OVERDUE;
            await this.em.persist(invoice);
          }
        }
      }
    }

    await this.em.flush();
    return { processed, failed };
  }

  private async renewSubscription(subscription: SubscriptionEntity): Promise<void> {
    const nextBillingDate = this.calculateNextBillingDate(
      subscription.billing_cycle,
      subscription.next_billing_date || new Date(),
    );
    const endDate = this.calculateEndDate(subscription.billing_cycle);

    // Create new invoice
    const invoice = await this.createInvoice(
      subscription,
      `renewal_${subscription.id}_${Date.now()}`,
    );

    // Process payment based on subscription payment method
    if (subscription.payment_method === SubscriptionPaymentMethod.WALLET_BALANCE) {
      await this.processInvoicePayment(invoice.id, InvoicePaymentMethod.WALLET_BALANCE);
    }

    // Update subscription
    subscription.next_billing_date = nextBillingDate;
    subscription.end_date = endDate;
    subscription.last_billed_date = invoice.period_end;

    await this.em.persistAndFlush(subscription);
  }
}
