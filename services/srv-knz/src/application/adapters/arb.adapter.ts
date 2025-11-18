import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { LoggerService } from '@core/services/logger.service';

export interface ArbBookingInfo {
  booking_id: string;
  customer_id: string;
  partner_id: string;
  status: string;
  escrow_amount_yer: number;
}

/**
 * KNZ ARB Adapter
 *
 * Integrates with ARB service for booking and escrow information.
 */
@Injectable()
export class KnzArbAdapter {
  private readonly arbApiUrl: string;
  private readonly httpClient: AxiosInstance;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.arbApiUrl = this.configService.get<string>('ARB_API_URL', 'http://localhost:3003');
    this.httpClient = axios.create({
      baseURL: this.arbApiUrl,
      timeout: 30000,
    });
  }

  async getBookingInfo(bookingId: string): Promise<ArbBookingInfo | null> {
    this.logger.log('Fetching ARB booking info', { bookingId });

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Service-Name': 'knz',
      };

      const response = await this.httpClient.get<ArbBookingInfo>(
        `${this.arbApiUrl}/api/arb/bookings/${bookingId}`,
        { headers },
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      this.logger.error('Failed to fetch ARB booking info', {
        error: error instanceof Error ? error.message : String(error),
        bookingId,
      });
      return null;
    }
  }
}

