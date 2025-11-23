import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import {
import { colors } from '../../../lib/tokens';

  EsfRequest,
  EsfMatch,
  EsfMessage,
  CreateRequestRequest,
  UpdateAvailabilityRequest,
  SendMessageRequest,
} from '../../types/esf';

class EsfService {
  // Requests
  async getRequests(): Promise<EsfRequest[]> {
    return apiClient.get(API_ENDPOINTS.ESF.REQUESTS);
  }

  async createRequest(request: CreateRequestRequest): Promise<EsfRequest> {
    return apiClient.post(API_ENDPOINTS.ESF.REQUESTS, request);
  }

  async cancelRequest(requestId: string): Promise<void> {
    return apiClient.post(`${API_ENDPOINTS.ESF.REQUESTS}/${requestId}/cancel`);
  }

  // Matches
  async getMatches(): Promise<EsfMatch[]> {
    return apiClient.get(API_ENDPOINTS.ESF.MATCHES);
  }

  // Messages
  async getMessages(matchId: string): Promise<EsfMessage[]> {
    return apiClient.get(API_ENDPOINTS.ESF.MATCH_CHAT(matchId));
  }

  async sendMessage(
    matchId: string,
    request: SendMessageRequest,
  ): Promise<EsfMessage> {
    return apiClient.post(API_ENDPOINTS.ESF.MATCH_CHAT(matchId), request);
  }

  // Availability
  async getAvailability(): Promise<{
    status: string;
    bloodTypes?: string[];
    location?: {
      city: string;
      region: string;
    };
  }> {
    return apiClient.get(API_ENDPOINTS.ESF.AVAILABILITY);
  }

  async updateAvailability(request: UpdateAvailabilityRequest): Promise<{
    status: string;
    bloodTypes?: string[];
    location?: {
      city: string;
      region: string;
    };
  }> {
    return apiClient.patch(API_ENDPOINTS.ESF.AVAILABILITY, request);
  }
}

export const esfService = new EsfService();
