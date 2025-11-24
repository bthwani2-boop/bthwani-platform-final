import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * Partner Identity Adapter
 *
 * Adapter for Identity service to handle partner authentication and profile management.
 */
@Injectable()
export class PartnerIdentityAdapter {
  private readonly identityBaseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.identityBaseUrl =
      this.configService.get<string>('IDENTITY_SERVICE_URL') || 'http://localhost:3003';
  }

  async requestOtp(phone: string): Promise<{ expires_in: number }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.identityBaseUrl}/auth/partner/otp`, {
          phone,
        }),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Identity adapter: Partner OTP request failed ' +
          JSON.stringify({
            phone,
            error: error instanceof Error ? error.message : 'Unknown error',
          }),
      );
      throw error;
    }
  }

  async verifyOtp(
    phone: string,
    otp: string,
  ): Promise<{
    authenticated: boolean;
    partner_id: string;
    access_token: string;
    refresh_token: string;
  }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.identityBaseUrl}/auth/partner/verify`, {
          phone,
          otp,
        }),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Identity adapter: Partner OTP verification failed ' +
          JSON.stringify({
            phone,
            error: error instanceof Error ? error.message : 'Unknown error',
          }),
      );
      throw error;
    }
  }

  async getPartnerProfile(partnerId: string): Promise<{
    id: string;
    name?: string;
    phone: string;
    store_name?: string;
    status: string;
    services: string[];
    roles: string[];
  }> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.identityBaseUrl}/api/identity/partners/${partnerId}`),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Identity adapter: Get partner profile failed ' +
          JSON.stringify({
            partnerId,
            error: error instanceof Error ? error.message : 'Unknown error',
          }),
      );
      throw error;
    }
  }

  async refreshToken(refreshToken: string): Promise<{
    access_token: string;
    expires_in: number;
  }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.identityBaseUrl}/auth/partner/refresh`, {
          refresh_token: refreshToken,
        }),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        `Identity adapter: Partner token refresh failed - ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw error;
    }
  }
}
