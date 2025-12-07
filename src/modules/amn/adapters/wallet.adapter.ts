import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';


/**
 * Transfer Request (for charge/payout)
 */
export interface TransferRequest {
  from_account_id: string;
  to_account_id: string;
  amount_yer: number;
  currency?: string;
  service_ref?: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Transfer Response
 */
export interface TransferResponse {
  transfer_id: string;
  transaction_id: string;
  status: 'success' | 'pending' | 'failed';
  from_account_id: string;
  to_account_id: string;
  amount_yer: number;
  currency: string;
}

/**
 * AMN Wallet Adapter
 *
 * Integrates with WLT service for ride charges and driver payouts.
 *
 * Finance Invariants:
 * - Idempotency-Key required on all transactional POSTs
 * - Wallet = Ledger (no bank payouts, ledger entries only)
 * - Dual-sign required for bank payouts (not applicable here)
 */
@Injectable()
export class AmnWalletAdapter {
  private readonly wltApiUrl: string;
  private readonly wltTimeout: number;
  private readonly httpClient;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    private readonly logger: LoggerService,
  ) {
    this.wltApiUrl =
      this.configService.get<string>('WLT_API_URL') || 'http://localhost:3001';
    this.wltTimeout = parseInt(
      this.configService.get<string>('WLT_TIMEOUT_MS') || '10000',
      10,
    );

    // Create HTTP client
    this.httpClient = this.httpService.axiosRef;
  }

  /**
   * Charge Passenger
   *
   * Charges a passenger's wallet for a trip.
   * Idempotency-Key is required.
   */
  async chargePassenger(
    passengerId: string,
    amountYer: number,
    tripId: string,
    idempotencyKey: string,
  ): Promise<{ transactionId: string }> {
    this.logger.log('Charge passenger for trip', {
      passengerId,
      amountYer,
      tripId,
      idempotencyKey,
    });

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Service-Name': 'amn',
        'Idempotency-Key': idempotencyKey,
      };

      // Use transfers endpoint (Wallet=Ledger constraint)
      // Charge: passenger -> platform_amn account
      const transferPayload: TransferRequest = {
        from_account_id: passengerId,
        to_account_id: 'platform_amn', // Platform account for AMN charges
        amount_yer: amountYer,
        currency: 'YER',
        service_ref: 'AMN',
        description: `AMN Trip Charge - Trip ${tripId}`,
        metadata: {
          tripId,
          service: 'amn',
          type: 'trip_charge',
        },
      };

      const response = await firstValueFrom(
        this.httpService.post<TransferResponse>(
          `${this.wltApiUrl}/api/wlt/transfers`,
          transferPayload,
          {
            headers,
            timeout: this.wltTimeout,
          },
        ),
      );

      if (response.data.status === 'failed') {
        throw new Error(`Charge failed: ${response.data.transaction_id}`);
      }

      this.logger.log('Passenger charged successfully', {
        transactionId: response.data.transaction_id,
        transferId: response.data.transfer_id,
        passengerId,
        amountYer,
        tripId,
      });

      return {
        transactionId: response.data.transaction_id,
      };
    } catch (error) {
      this.logger.error(
        'Failed to charge passenger',
        error instanceof Error ? error.stack : String(error),
        {
          passengerId,
          amountYer,
          tripId,
          idempotencyKey,
        },
      );

      // Re-throw with context
      if (error instanceof Error) {
        throw new Error(`Charge failed: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Payout Captain
   *
   * Pays out to a captain's wallet for a trip.
   * Idempotency-Key is required.
   *
   * Note: This is a ledger entry only (Wallet=Ledger constraint).
   * Bank payouts require dual-sign and are handled separately.
   */
  async payoutCaptain(
    captainId: string,
    amountYer: number,
    tripId: string,
    idempotencyKey: string,
  ): Promise<{ transactionId: string }> {
    this.logger.log('Payout captain for trip', {
      captainId,
      amountYer,
      tripId,
      idempotencyKey,
    });

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Service-Name': 'amn',
        'Idempotency-Key': idempotencyKey,
      };

      // Use transfers endpoint (Wallet=Ledger constraint)
      // Payout: platform_amn account -> captain
      const transferPayload: TransferRequest = {
        from_account_id: 'platform_amn', // Platform account for AMN payouts
        to_account_id: captainId,
        amount_yer: amountYer,
        currency: 'YER',
        service_ref: 'AMN',
        description: `AMN Trip Payout - Trip ${tripId}`,
        metadata: {
          tripId,
          service: 'amn',
          type: 'trip_payout',
        },
      };

      const response = await firstValueFrom(
        this.httpService.post<TransferResponse>(
          `${this.wltApiUrl}/api/wlt/transfers`,
          transferPayload,
          {
            headers,
            timeout: this.wltTimeout,
          },
        ),
      );

      if (response.data.status === 'failed') {
        throw new Error(`Payout failed: ${response.data.transaction_id}`);
      }

      this.logger.log('Captain paid out successfully', {
        transactionId: response.data.transaction_id,
        transferId: response.data.transfer_id,
        captainId,
        amountYer,
        tripId,
      });

      return {
        transactionId: response.data.transaction_id,
      };
    } catch (error) {
      this.logger.error(
        'Failed to payout captain',
        error instanceof Error ? error.stack : String(error),
        {
          captainId,
          amountYer,
          tripId,
          idempotencyKey,
        },
      );

      // Re-throw with context
      if (error instanceof Error) {
        throw new Error(`Payout failed: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get Balance
   *
   * Gets the current balance of an account.
   */
  async getBalance(accountId: string): Promise<{ balanceYer: number }> {
    this.logger.log('Get account balance', { accountId });

    try {
      const response = await firstValueFrom(
        this.httpService.get<{ balanceYer: number }>(
          `${this.wltApiUrl}/api/wlt/accounts/${accountId}/balance`,
          {
            headers: {
              'X-Service-Name': 'amn',
            },
            timeout: this.wltTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        'Failed to get balance',
        error instanceof Error ? error.stack : String(error),
        { accountId },
      );
      throw error;
    }
  }
}
