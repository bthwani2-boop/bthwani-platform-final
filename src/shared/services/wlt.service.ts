import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '../../core/services/logger.service';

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
    private readonly logger: LoggerService,
  ) {
    this.wltApiUrl = this.configService.get<string>('WLT_API_URL', 'http://localhost:3001');
  }

  async authorizePayment(request: PaymentRequest): Promise<PaymentResponse> {
    // TODO: Implement actual WLT service integration
    // For now, return mock response
    this.logger.log('Authorizing payment via WLT', {
      orderId: request.orderId,
      customerId: request.customerId,
      amount: request.amount,
      currency: request.currency,
    });

    // Mock implementation - replace with actual HTTP call to WLT service
    // const response = await this.httpService.post(`${this.wltApiUrl}/payments/authorize`, request);

    return {
      transactionId: `txn_${Date.now()}`,
      status: 'authorized',
      amount: request.amount,
      currency: request.currency,
    };
  }

  async capturePayment(transactionId: string): Promise<PaymentResponse> {
    // TODO: Implement actual WLT service integration
    this.logger.log('Capturing payment via WLT', { transactionId });

    // Mock implementation
    return {
      transactionId,
      status: 'captured',
      amount: '0',
      currency: 'YER',
    };
  }

  async refundPayment(transactionId: string, amount?: string): Promise<PaymentResponse> {
    // TODO: Implement actual WLT service integration
    this.logger.log('Refunding payment via WLT', { transactionId, amount });

    // Mock implementation
    return {
      transactionId,
      status: 'captured',
      amount: amount || '0',
      currency: 'YER',
    };
  }

  /**
   * Create an internal wallet transfer between two on-platform accounts.
   * This is used for scenarios مثل "فكة بالمحفظة" بين الكابتن والعميل.
   * NOTE: This is currently a mock implementation; replace with real HTTP call to WLT.
   */
  async createInternalTransfer(
    request: InternalTransferRequest,
  ): Promise<InternalTransferResponse> {
    this.logger.log('Creating internal transfer via WLT', {
      fromAccountId: request.fromAccountId,
      toAccountId: request.toAccountId,
      amount: request.amount,
      currency: request.currency,
      reason: request.reason,
      metadata: request.metadata,
    });

    // TODO: Replace with actual HTTP call to WLT internal transfers endpoint:
    // POST `${this.wltApiUrl}/internal-transfers`

    return {
      transferId: `itr_${Date.now()}`,
      status: 'completed',
      amount: request.amount,
      currency: request.currency,
    };
  }
}
