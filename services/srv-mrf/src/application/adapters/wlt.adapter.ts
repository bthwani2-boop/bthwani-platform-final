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

/**
 * MRF WLT Adapter
 *
 * Integrates with WLT service for wallet account information.
 */
@Injectable()
export class MrfWltAdapter {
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
        'X-Service-Name': 'mrf',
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
      this.logger.error('Failed to fetch WLT account info', {
        error: error instanceof Error ? error.message : String(error),
        userId,
      });
      return null;
    }
  }
}

