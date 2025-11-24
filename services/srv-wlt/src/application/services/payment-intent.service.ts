import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PaymentIntentRepository } from '../../infrastructure/repositories/payment-intent.repository';
import {
  PaymentIntentEntity,
  PaymentIntentStatus,
} from '../../infrastructure/entities/payment-intent.entity';
import { ProvidersService } from './providers.service';
import { AccountService } from './account.service';
import { LedgerEngine } from './ledger-engine.service';
import { CoaMappingService } from './coa-mapping.service';
// Import CoaAccountService from srv-fin (this will require proper module setup)
import { CoaAccountService } from '@bthwani/srv-fin';
import { EntryType, EntryCategory } from '../../infrastructure/entities/journal-entry.entity';
import { AccountType } from '../../infrastructure/entities/account.entity';
import { LoggerService } from '@core/services/logger.service';
import { AuditLoggerService } from './audit-logger.service';

export interface CreatePaymentIntentRequest {
  orderReference: string;
  amount: number;
  currency?: string;
  customerId?: string;
  metadata?: Record<string, unknown>;
  providerCode?: string;
}

export interface ConfirmPaymentIntentRequest {
  providerPayload: Record<string, unknown>;
  reconciliationReference?: string;
}

export interface CaptureAdjustRequest {
  deltaAmount: number;
  reasonCode: string;
  notes?: string;
}

@Injectable()
export class PaymentIntentService {
  constructor(
    private readonly paymentIntentRepository: PaymentIntentRepository,
    private readonly providersService: ProvidersService,
    private readonly accountService: AccountService,
    private readonly ledgerEngine: LedgerEngine,
    private readonly coaMappingService: CoaMappingService,
    private readonly coaAccountService: CoaAccountService,
    private readonly logger: LoggerService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  async createIntent(
    request: CreatePaymentIntentRequest,
    idempotencyKey: string,
    userId?: string,
  ): Promise<PaymentIntentEntity> {
    const {
      orderReference,
      amount,
      currency = 'YER',
      customerId,
      metadata,
      providerCode,
    } = request;

    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    // Check if intent already exists for this order reference (idempotency)
    const existingIntent = await this.paymentIntentRepository.findByOrderReference(orderReference);
    if (existingIntent) {
      this.logger.log('Payment intent already exists for order reference', {
        orderReference,
        intentId: existingIntent.id,
      });
      return existingIntent;
    }

    // Get or create customer account if customerId is provided
    let accountId: string | undefined;
    if (customerId) {
      const account = await this.accountService.getOrCreateAccount({
        ownerId: customerId,
        accountType: AccountType.USER,
      });
      accountId = account.id;
    }

    const intent = new PaymentIntentEntity();
    intent.order_reference = orderReference;
    intent.amount = amount;
    intent.currency = currency;
    intent.customer_id = customerId;
    intent.status = PaymentIntentStatus.REQUIRES_PAYMENT_METHOD;
    intent.provider_code = providerCode;
    intent.metadata = metadata || {};

    // If provider code is specified, initiate charge immediately
    if (providerCode && accountId) {
      try {
        const providerResponse = await this.providersService.charge({
          accountId,
          amount,
          currency,
          providerCode,
          serviceRef: 'WLT',
          metadata: { intent_id: intent.id, order_reference: orderReference },
        });

        intent.status = PaymentIntentStatus.PROCESSING;
        intent.provider_response = providerResponse as Record<string, unknown>;
        if ((providerResponse as Record<string, unknown>).intent_id) {
          intent.provider_intent_id = (providerResponse as Record<string, unknown>)
            .intent_id as string;
        }
        if ((providerResponse as Record<string, unknown>).client_secret) {
          intent.client_secret = (providerResponse as Record<string, unknown>)
            .client_secret as string;
        }
        if ((providerResponse as Record<string, unknown>).requires_action) {
          intent.status = PaymentIntentStatus.REQUIRES_ACTION;
          intent.next_action = {
            type: 'payment_method',
            data: (providerResponse as Record<string, unknown>).requires_action as Record<
              string,
              unknown
            >,
          };
        }
      } catch (error) {
        this.logger.error('Failed to initiate provider charge', error);
        intent.status = PaymentIntentStatus.FAILED;
        intent.metadata = {
          ...intent.metadata,
          error: (error as Error).message,
        };
      }
    }

    const savedIntent = await this.paymentIntentRepository.create(intent);

    await this.auditLogger.logPaymentIntent({
      intentId: savedIntent.id,
      orderReference,
      amount,
      status: savedIntent.status,
      userId,
    });

    return savedIntent;
  }

  async getIntent(intentId: string): Promise<PaymentIntentEntity> {
    const intent = await this.paymentIntentRepository.findOne(intentId);
    if (!intent) {
      throw new NotFoundException('Payment intent not found');
    }
    return intent;
  }

  async confirmIntent(
    intentId: string,
    request: ConfirmPaymentIntentRequest,
    idempotencyKey: string,
    userId?: string,
  ): Promise<PaymentIntentEntity> {
    const intent = await this.paymentIntentRepository.findOne(intentId);
    if (!intent) {
      throw new NotFoundException('Payment intent not found');
    }

    const { providerPayload, reconciliationReference } = request;

    // Update intent with provider response
    if (providerPayload.status === 'succeeded' || providerPayload.success === true) {
      intent.status = PaymentIntentStatus.SUCCEEDED;
    } else if (providerPayload.status === 'failed' || providerPayload.success === false) {
      intent.status = PaymentIntentStatus.FAILED;
    } else if (providerPayload.status === 'requires_action') {
      intent.status = PaymentIntentStatus.REQUIRES_ACTION;
      intent.next_action = {
        type: 'payment_method',
        data: providerPayload.requires_action as Record<string, unknown>,
      };
    }

    intent.provider_response = providerPayload;
    if (reconciliationReference) {
      intent.reconciliation_reference = reconciliationReference;
    }

    const updatedIntent = await this.paymentIntentRepository.updateStatus(intentId, intent.status, {
      provider_payload: providerPayload,
    });

    // If payment succeeded, create double-entry ledger entries
    if (intent.status === PaymentIntentStatus.SUCCEEDED && intent.customer_id) {
      const customerAccount = await this.accountService.getOrCreateAccount({
        ownerId: intent.customer_id,
        accountType: AccountType.USER,
      });

      const transactionRef = `payment_${intentId}_${Date.now()}`;

      // Double-entry: Customer wallet (liability) decreases, Platform revenue increases
      // Use proper COA account resolution from fin.ledger_accounts

      const serviceRef = intent.order_reference.split('_')[0] || 'WLT';

      // Get customer wallet account (liability account 2121)
      const customerWalletAccount = await this.coaAccountService.getCustomerWalletAccount();

      // Get appropriate revenue account based on service
      let revenueAccount;
      try {
        if (serviceRef === 'DSH') {
          revenueAccount = await this.coaAccountService.getDeliveryRevenueAccount();
        } else if (serviceRef === 'KNZ') {
          revenueAccount = await this.coaAccountService.getMarketplaceRevenueAccount();
        } else {
          revenueAccount = await this.coaAccountService.getPlatformRevenueAccount();
        }
      } catch (error) {
        this.logger.warn(`Revenue account not found for service ${serviceRef}, using default`, error);
        revenueAccount = await this.coaAccountService.getPlatformRevenueAccount();
      }

      await this.ledgerEngine.post({
        transactionRef,
        entries: [
          // Debit: Customer wallet liability (money coming out of customer account)
          {
            accountId: customerWalletAccount.id,
            entryType: EntryType.DEBIT,
            category: EntryCategory.PAYMENT,
            amount: intent.amount,
            currency: intent.currency,
            serviceRef,
            description: `Payment debit for order ${intent.order_reference}`,
            metadata: {
              intent_id: intentId,
              order_reference: intent.order_reference,
              provider: intent.provider_code,
              entry_type: 'customer_wallet_debit',
              coa_code: customerWalletAccount.code,
              customer_account_id: customerAccount.id
            },
          },
          // Credit: Platform revenue (money going to platform)
          {
            accountId: revenueAccount.id,
            entryType: EntryType.CREDIT,
            category: EntryCategory.REVENUE,
            amount: intent.amount,
            currency: intent.currency,
            serviceRef,
            description: `Payment revenue for order ${intent.order_reference}`,
            metadata: {
              intent_id: intentId,
              order_reference: intent.order_reference,
              provider: intent.provider_code,
              entry_type: 'platform_revenue_credit',
              coa_code: revenueAccount.code
            },
          },
        ],
      });
    }

    await this.auditLogger.logPaymentIntent({
      intentId: updatedIntent.id,
      orderReference: updatedIntent.order_reference,
      amount: Number(updatedIntent.amount),
      status: updatedIntent.status,
      userId,
    });

    return updatedIntent;
  }

  async captureAdjust(
    intentId: string,
    request: CaptureAdjustRequest,
    idempotencyKey: string,
    userId?: string,
  ): Promise<PaymentIntentEntity> {
    const intent = await this.paymentIntentRepository.findOne(intentId);
    if (!intent) {
      throw new NotFoundException('Payment intent not found');
    }

    if (intent.status !== PaymentIntentStatus.SUCCEEDED) {
      throw new BadRequestException('Can only adjust capture amount for succeeded intents');
    }

    const { deltaAmount, reasonCode, notes } = request;

    // Update capture amount
    const updatedIntent = await this.paymentIntentRepository.updateCaptureAmount(
      intentId,
      deltaAmount,
    );

    // Create adjustment ledger entry if customer account exists
    if (intent.customer_id) {
      const account = await this.accountService.getOrCreateAccount({
        ownerId: intent.customer_id,
        accountType: AccountType.USER,
      });

      const transactionRef = `capture_adjust_${intentId}_${Date.now()}`;
      await this.ledgerEngine.post({
        transactionRef,
        entries: [
          {
            accountId: account.id,
            entryType: deltaAmount > 0 ? EntryType.CREDIT : EntryType.DEBIT,
            category: EntryCategory.PAYMENT,
            amount: Math.abs(deltaAmount),
            currency: intent.currency,
            serviceRef: intent.order_reference.split('_')[0] || 'WLT',
            description: `Capture adjustment for order ${intent.order_reference}: ${reasonCode}`,
            metadata: {
              intent_id: intentId,
              order_reference: intent.order_reference,
              reason_code: reasonCode,
              notes,
            },
          },
        ],
      });
    }

    await this.auditLogger.logPaymentIntent({
      intentId: updatedIntent.id,
      orderReference: updatedIntent.order_reference,
      amount: Number(updatedIntent.amount),
      status: updatedIntent.status,
      userId,
    });

    return updatedIntent;
  }
}
