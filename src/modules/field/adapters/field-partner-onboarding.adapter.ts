import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';

interface ListPartnersOptions {
  cursor?: string;
  limit?: number;
  status?: string;
  search?: string;
}

/**
 * Field Partner Onboarding Adapter
 *
 * Adapter for DSH Service - Partner Onboarding endpoints.
 * This adapter calls DSH service directly via HTTP.
 */
@Injectable()
export class FieldPartnerOnboardingAdapter {
  private readonly dshServiceBaseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.dshServiceBaseUrl =
      this.configService.get<string>('DSH_SERVICE_URL') ||
      this.configService.get<string>('VAR_SVC_DSH_URL') ||
      'http://localhost:3001';
  }

  async createPartnerLead(
    data: {
      legal_name: string;
      trade_name: string;
      category: string;
      address: string;
      latitude: number;
      longitude: number;
      contacts: Array<{
        name: string;
        phone: string;
        email?: string;
        role?: string;
      }>;
      notes?: string;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<{ id: string }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/intake`,
          {
            ...data,
            created_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Create lead failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          agentId,
        },
      );
      throw error;
    }
  }

  async updatePartnerLead(
    partnerId: string,
    data: Record<string, unknown>,
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      // Note: DSH may not have a direct update endpoint for intake
      // This might need to be handled differently or added to DSH
      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}`,
          {
            ...data,
            updated_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Update lead failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async submitIdentity(
    partnerId: string,
    data: {
      legal_name: string;
      crn: string;
      tax_id?: string;
      owner_name: string;
      owner_id: string;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/identity`,
          {
            ...data,
            submitted_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Submit identity failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async submitSiteSurvey(
    partnerId: string,
    data: {
      verified_address: string;
      latitude: number;
      longitude: number;
      accuracy_meters?: number;
      facility_basics?: string;
      photo_media_ids?: string[];
      notes?: string;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      // Site survey might be part of partner update or a separate endpoint
      // Adjust endpoint based on DSH API specification
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/site-survey`,
          {
            ...data,
            submitted_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Submit site survey failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async submitKycDocs(
    partnerId: string,
    documents: Array<{
      type: string;
      media_id: string;
      document_number?: string;
      expiry_date?: string;
    }>,
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/documents`,
          {
            documents,
            submitted_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Submit KYC docs failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async submitConsent(
    partnerId: string,
    data: {
      consent_given: boolean;
      signature_media_id?: string;
      terms_version?: string;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      // Note: Consent might be part of documents or a separate endpoint
      // Adjust endpoint based on DSH API specification
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/consent`,
          {
            ...data,
            submitted_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Submit consent failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async submitReadiness(
    partnerId: string,
    data: {
      checks: Array<{
        item_id: string;
        passed: boolean;
        notes?: string;
      }>;
      status: 'ready' | 'needs_followup';
      followup_notes?: string;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      // Note: Readiness might be part of review submission or a separate endpoint
      // Adjust endpoint based on DSH API specification
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/readiness`,
          {
            ...data,
            submitted_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Submit readiness failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async listPartners(agentId: string, options: ListPartnersOptions): Promise<unknown> {
    try {
      // Use pending endpoint if status is 'pending', otherwise use general list
      const endpoint =
        options.status === 'pending'
          ? `${this.dshServiceBaseUrl}/api/dls/partners/pending`
          : `${this.dshServiceBaseUrl}/api/dls/partners`;

      const response = await firstValueFrom(
        this.httpService.get(endpoint, {
          params: {
            agent_id: agentId,
            ...(options.cursor && { cursor: options.cursor }),
            ...(options.limit && { limit: options.limit }),
            ...(options.search && { search: options.search }),
          },
        }),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: List partners failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          agentId,
        },
      );
      throw error;
    }
  }

  async getPartner(partnerId: string, agentId: string): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}`, {
          params: { agent_id: agentId },
        }),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Get partner failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      return null;
    }
  }

  async createUnplannedVisit(
    partnerId: string,
    data: { agent_id: string; purpose: string; notes?: string },
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      // Note: This endpoint may not exist in DSH - might need to be added
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/visits`,
          data,
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Create unplanned visit failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
        },
      );
      throw error;
    }
  }

  // Store Management
  async createStore(
    partnerId: string,
    data: {
      name: string;
      address: string;
      latitude: number;
      longitude: number;
      phone?: string;
      email?: string;
      operating_hours?: Record<string, unknown>;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<{ id: string }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/stores`,
          {
            ...data,
            created_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Create store failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async updateStore(
    storeId: string,
    data: {
      name?: string;
      address?: string;
      phone?: string;
      email?: string;
      operating_hours?: Record<string, unknown>;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.dshServiceBaseUrl}/api/dls/stores/${storeId}`,
          {
            ...data,
            updated_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Update store failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          storeId,
          agentId,
        },
      );
      throw error;
    }
  }

  async getStore(storeId: string, agentId: string): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.dshServiceBaseUrl}/api/dls/stores/${storeId}`, {
          params: { agent_id: agentId },
        }),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Get store failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          storeId,
          agentId,
        },
      );
      return null;
    }
  }

  async setZones(
    storeId: string,
    data: {
      zones: Array<{
        name: string;
        polygon: Array<{ latitude: number; longitude: number }>;
      }>;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.put(
          `${this.dshServiceBaseUrl}/api/dls/stores/${storeId}/zones`,
          {
            ...data,
            updated_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Set zones failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          storeId,
          agentId,
        },
      );
      throw error;
    }
  }

  async setDeliveryModes(
    storeId: string,
    data: {
      modes: Array<{
        type: string;
        enabled: boolean;
        settings?: Record<string, unknown>;
      }>;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.put(
          `${this.dshServiceBaseUrl}/api/dls/stores/${storeId}/delivery-modes`,
          {
            ...data,
            updated_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Set delivery modes failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          storeId,
          agentId,
        },
      );
      throw error;
    }
  }

  async setCommission(
    storeId: string,
    data: {
      commission_rate: number;
      commission_type: string;
      minimum_order?: number;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.put(
          `${this.dshServiceBaseUrl}/api/dls/stores/${storeId}/commission`,
          {
            ...data,
            updated_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Set commission failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          storeId,
          agentId,
        },
      );
      throw error;
    }
  }

  async setBankDetails(
    partnerId: string,
    data: {
      bank_name: string;
      account_number: string;
      iban?: string;
      account_holder_name: string;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.put(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/bank`,
          {
            ...data,
            updated_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Set bank details failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async inviteManager(
    partnerId: string,
    data: {
      email: string;
      name: string;
      role?: string;
    },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/users/invite`,
          {
            ...data,
            invited_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Invite manager failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async submitForReview(
    partnerId: string,
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/submit-review`,
          {
            submitted_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Submit for review failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async approvePartner(
    partnerId: string,
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/approve`,
          {
            approved_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Approve partner failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }

  async rejectPartner(
    partnerId: string,
    data: { reason: string; notes?: string },
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dshServiceBaseUrl}/api/dls/partners/${partnerId}/reject`,
          {
            ...data,
            rejected_by: agentId,
          },
          {
            headers: { 'idempotency-key': idempotencyKey },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Partner onboarding adapter: Reject partner failed',
        error instanceof Error ? error.message : 'Unknown error',
        {
          partnerId,
          agentId,
        },
      );
      throw error;
    }
  }
}
