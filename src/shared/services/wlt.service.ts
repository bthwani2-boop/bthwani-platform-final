import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { LoggerService } from '../../core/services/logger.service';
import { safeLogger } from '../../../shared/src/logging/safeLogger';
import { randomUUID } from 'crypto';
import { firstValueFrom } from 'rxjs';

export interface PaymentRequest {
  amount: string;
  currency: string;
  orderId: string;
  customerId: string;
  idempotencyKey: string;
}

export interface PaymentResponse {
  transactionId: string;
  status: 'authorized' | 'captured' | 'failed';
  amount: string;
  currency: string;
}

export interface InternalTransferRequest {
  fromAccountId: string;
  toAccountId: string;
  amount: string;
  currency: string;
  idempotencyKey: string;
  reason?: string;
  metadata?: Record<string, unknown>;
}

export interface InternalTransferResponse {
  transferId: string;
  status: 'pending' | 'completed' | 'failed';
  amount: string;
  currency: string;
}

@Injectable()
export class WltService {
  private readonly wltApiUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    private readonly logger: LoggerService,
  ) {
    this.wltApiUrl = this.configService.get<string>('WLT_API_URL', 'http://localhost:3001');
  }

  async authorizePayment(request: PaymentRequest): Promise<PaymentResponse> {
    const correlationId = randomUUID();

    safeLogger.logBusinessEvent('Authorizing payment via WLT', {
      correlation_id: correlationId,
      service: 'WLT',
      operation_type: 'payment_authorization'
    }, {
      orderId: request.orderId,
      customerId: request.customerId,
      amount: parseFloat(request.amount), // Convert to number for bucketing
      currency: request.currency,
      idempotencyKey: request.idempotencyKey,
    });

    try {
      // Call WLT service to create payment intent
      const response = await firstValueFrom(
        this.httpService.post(`${this.wltApiUrl}/api/wlt/intents`, {
      amount: request.amount,
      currency: request.currency,
          order_reference: request.orderId,
          customer_id: request.customerId,
          metadata: request.metadata,
        }, {
          headers: {
            'Idempotency-Key': request.idempotencyKey,
            'Content-Type': 'application/json',
          },
        })
      );

      const data = response.data;

      return {
        transactionId: data.id || data.intent_id || `txn_${Date.now()}`,
        status: data.status === 'requires_payment_method' ? 'authorized' : 'failed',
        amount: data.amount || request.amount,
        currency: data.currency || request.currency,
      };
    } catch (error) {
      safeLogger.error('Failed to authorize payment via WLT', error, {
        correlation_id: correlationId,
        service: 'WLT',
        operation_type: 'payment_authorization'
      }, {
        orderId: request.orderId,
        customerId: request.customerId,
      });
      throw error;
    }
  }

  async capturePayment(transactionId: string): Promise<PaymentResponse> {
    const correlationId = randomUUID();

    safeLogger.logBusinessEvent('Capturing payment via WLT', {
      correlation_id: correlationId,
      service: 'WLT',
      operation_type: 'payment_capture'
    }, {
      transactionId
    });

    try {
      // Call WLT service to capture payment
      const response = await firstValueFrom(
        this.httpService.post(`${this.wltApiUrl}/api/wlt/intents/${transactionId}/capture-adjust`, {
          delta_amount: 0, // Full capture
          reason_code: 'order_delivery',
          notes: 'Order delivery completed',
        }, {
          headers: {
            'Content-Type': 'application/json',
          },
        })
      );

      const data = response.data;

    return {
      transactionId,
      status: 'captured',
        amount: data.amount || '0',
        currency: data.currency || 'YER',
    };
    } catch (error) {
      safeLogger.error('Failed to capture payment via WLT', error, {
        correlation_id: correlationId,
        service: 'WLT',
        operation_type: 'payment_capture'
      }, {
        transactionId
      });
      throw error;
    }
  }

  async refundPayment(transactionId: string, amount?: string): Promise<PaymentResponse> {
    const correlationId = randomUUID();

    safeLogger.logBusinessEvent('Refunding payment via WLT', {
      correlation_id: correlationId,
      service: 'WLT',
      operation_type: 'payment_refund'
    }, {
      transactionId,
      amount: amount ? parseFloat(amount) : undefined
    });

    try {
      // Call WLT service to refund payment
      const response = await firstValueFrom(
        this.httpService.post(`${this.wltApiUrl}/api/wlt/inbound/refunds`, {
          intent_id: transactionId,
          amount,
          reason: 'order_cancelled',
        }, {
          headers: {
            'Content-Type': 'application/json',
          },
        })
      );

      const data = response.data;

    return {
      transactionId,
        status: 'captured', // Refund completed
        amount: data.amount || amount || '0',
        currency: data.currency || 'YER',
    };
    } catch (error) {
      safeLogger.error('Failed to refund payment via WLT', error, {
        correlation_id: correlationId,
        service: 'WLT',
        operation_type: 'payment_refund'
      }, {
        transactionId,
        amount: amount ? parseFloat(amount) : undefined
      });
      throw error;
    }
  }

  /**
   * Create an internal wallet transfer between two on-platform accounts.
   * This is used for scenarios مثل "فكة بالمحفظة" بين الكابتن والعميل.
   */
  async createInternalTransfer(
    request: InternalTransferRequest,
  ): Promise<InternalTransferResponse> {
    const correlationId = randomUUID();

    safeLogger.logBusinessEvent('Creating internal transfer via WLT', {
      correlation_id: correlationId,
      service: 'WLT',
      operation_type: 'internal_transfer'
    }, {
      fromAccountId: request.fromAccountId,
      toAccountId: request.toAccountId,
      amount: parseFloat(request.amount),
      currency: request.currency,
      reason: request.reason,
      metadata: request.metadata,
    });

    try {
      // Call WLT service to create internal transfer
      const response = await firstValueFrom(
        this.httpService.post(`${this.wltApiUrl}/wallet/transfers`, {
          from_account_id: request.fromAccountId,
          to_account_id: request.toAccountId,
      amount: request.amount,
      currency: request.currency,
          reason: request.reason,
          metadata: request.metadata,
        }, {
          headers: {
            'Idempotency-Key': request.idempotencyKey,
            'Content-Type': 'application/json',
          },
        })
      );

      const data = response.data;

      return {
        transferId: data.transfer_id || `itr_${Date.now()}`,
        status: data.status === 'completed' ? 'completed' : 'pending',
        amount: data.amount || request.amount,
        currency: data.currency || request.currency,
      };
    } catch (error) {
      safeLogger.error('Failed to create internal transfer via WLT', error, {
        correlation_id: correlationId,
        service: 'WLT',
        operation_type: 'internal_transfer'
      }, {
        fromAccountId: request.fromAccountId,
        toAccountId: request.toAccountId,
      });
      throw error;
    }
  }
}
