import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@core/services/logger.service';

export interface PaymentIntent {
  amount_yer: number;
  currency?: string;
  customer_id: string;
  description?: string;
  metadata?: Record<string, string>;
}

export interface PaymentIntentResponse {
  intent_id: string;
  client_secret?: string;
  status: 'created' | 'failed';
  error?: string;
}

export interface PaymentCapture {
  intent_id: string;
  amount_yer?: number;
}

export interface PaymentCaptureResponse {
  transaction_id: string;
  status: 'captured' | 'failed';
  amount_yer: number;
  error?: string;
}

export interface PaymentRefund {
  transaction_id: string;
  amount_yer?: number;
  reason?: string;
}

export interface PaymentRefundResponse {
  refund_id: string;
  status: 'refunded' | 'failed';
  amount_yer: number;
  error?: string;
}

/**
 * Base Payment Adapter
 *
 * Abstract base class for payment gateway adapters.
 * Implementations should extend this class and provide provider-specific logic.
 */
@Injectable()
export abstract class BasePaymentAdapter {
  protected readonly logger: LoggerService;
  protected readonly configService: ConfigService;

  constructor(
    logger: LoggerService,
    configService: ConfigService,
  ) {
    this.logger = logger;
    this.configService = configService;
  }

  /**
   * Create payment intent
   */
  abstract createPaymentIntent(intent: PaymentIntent, idempotencyKey?: string): Promise<PaymentIntentResponse>;

  /**
   * Capture payment
   */
  abstract capturePayment(capture: PaymentCapture): Promise<PaymentCaptureResponse>;

  /**
   * Refund payment
   */
  abstract refundPayment(refund: PaymentRefund): Promise<PaymentRefundResponse>;

  /**
   * Get payment status
   */
  abstract getPaymentStatus(transactionId: string): Promise<{
    status: string;
    amount_yer: number;
    currency: string;
  }>;
}

