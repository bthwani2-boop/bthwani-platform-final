import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { LoggerService } from '@core/services/logger.service';

export interface DshOrderInfo {
  order_id: string;
  partner_id: string;
  customer_id: string;
  status: string;
  total_amount_yer: number;
}

export interface DshPartnerInfo {
  partner_id: string;
  name: string;
  status: string;
}

/**
 * ARB DSH Adapter
 *
 * Integrates with DSH service for order and partner information.
 */
@Injectable()
export class ArbDshAdapter {
  private readonly dshApiUrl: string;
  private readonly httpClient: AxiosInstance;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.dshApiUrl = this.configService.get<string>('DSH_API_URL', 'http://localhost:3000');
    this.httpClient = axios.create({
      baseURL: this.dshApiUrl,
      timeout: 30000,
    });
  }

  async getOrderInfo(orderId: string): Promise<DshOrderInfo | null> {
    this.logger.log('Fetching DSH order info', { orderId });

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Service-Name': 'arb',
      };

      const response = await this.httpClient.get<DshOrderInfo>(
        `${this.dshApiUrl}/api/dsh/orders/${orderId}`,
        { headers },
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      this.logger.error(
        'Failed to fetch DSH order info',
        error instanceof Error ? error.stack : String(error),
        { orderId },
      );
      return null;
    }
  }

  async getPartnerInfo(partnerId: string): Promise<DshPartnerInfo | null> {
    this.logger.log('Fetching DSH partner info', { partnerId });

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Service-Name': 'arb',
      };

      const response = await this.httpClient.get<DshPartnerInfo>(
        `${this.dshApiUrl}/api/dsh/partners/${partnerId}`,
        { headers },
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      this.logger.error(
        'Failed to fetch DSH partner info',
        error instanceof Error ? error.stack : String(error),
        { partnerId },
      );
      return null;
    }
  }
}
