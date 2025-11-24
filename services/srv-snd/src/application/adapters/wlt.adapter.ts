import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { LoggerService } from '@core/services/logger.service';

export interface WalletAccountInfo {
  account_id: string;
  user_id: string;
  balance_yer: number;
  status: string;
}

export interface LedgerEntryRequest {
  request_id: string;
  requester_id: string;
  provider_id?: string;
  amount_yer: number;
  currency?: string;
  entry_type: string;
}

export interface LedgerEntryResponse {
  transaction_id: string;
  entry_id: string;
  status: string;
  amount_yer: number;
}

/**
 * SND WLT Adapter
 *
 * Integrates with WLT service for wallet and ledger operations.
 */
@Injectable()
export class SndWltAdapter {
  private readonly wltApiUrl: string;
  private readonly httpClient: AxiosInstance;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.wltApiUrl = this.configService.get<string>('WLT_API_URL', 'http://localhost:3001');
    this.httpClient = axios.create({
      baseURL: this.wltApiUrl,
      timeout: 30000,
    });
  }

  async getAccountInfo(userId: string): Promise<WalletAccountInfo | null> {
    this.logger.log('Fetching WLT account info', { userId });

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Service-Name': 'snd',
      };

      const response = await this.httpClient.get<WalletAccountInfo>(
        `${this.wltApiUrl}/api/wlt/accounts/user/${userId}`,
        { headers },
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      this.logger.error(
        'Failed to fetch WLT account info ' +
          JSON.stringify({
            error: error instanceof Error ? error.message : String(error),
            userId,
          }),
      );
      return null;
    }
  }

  async createLedgerEntry(
    request: LedgerEntryRequest,
    idempotencyKey?: string,
  ): Promise<LedgerEntryResponse> {
    this.logger.log('Creating ledger entry via WLT', {
      requestId: request.request_id,
      requesterId: request.requester_id,
      amountYer: request.amount_yer,
    });

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Service-Name': 'snd',
      };
      if (idempotencyKey) {
        headers['Idempotency-Key'] = idempotencyKey;
      }

      const response = await this.httpClient.post<LedgerEntryResponse>(
        `${this.wltApiUrl}/api/wlt/snd/ledger/entry`,
        request,
        { headers },
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        'Failed to create ledger entry ' +
          JSON.stringify({
            error: error instanceof Error ? error.message : String(error),
            requestId: request.request_id,
            amountYer: request.amount_yer,
          }),
      );
      throw error;
    }
  }
}
