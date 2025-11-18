import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { LoggerService } from '@core/services/logger.service';

export interface DshDeliveryInfo {
  order_id: string;
  captain_id?: string;
  status: string;
  delivery_address?: {
    location?: {
      lat: number;
      lon: number;
    };
  };
}

/**
 * MRF DSH Adapter
 *
 * Integrates with DSH service for delivery and order information.
 */
@Injectable()
export class MrfDshAdapter {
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

  async getDeliveryInfo(orderId: string): Promise<DshDeliveryInfo | null> {
    this.logger.log('Fetching DSH delivery info', { orderId });

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Service-Name': 'mrf',
      };

      const response = await this.httpClient.get<DshDeliveryInfo>(
        `${this.dshApiUrl}/api/dsh/orders/${orderId}`,
        { headers },
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      this.logger.error('Failed to fetch DSH delivery info', {
        error: error instanceof Error ? error.message : String(error),
        orderId,
      });
      return null;
    }
  }
}

