import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import {
import { colors } from '../../../lib/tokens';

  SndRequest,
  TrackingInfo,
  CreateRequestRequest,
} from '../../types/snd';

class SndService {
  async getRequests(): Promise<SndRequest[]> {
    return apiClient.get(API_ENDPOINTS.SND.REQUESTS);
  }

  async getRequestDetails(requestId: string): Promise<SndRequest> {
    return apiClient.get(API_ENDPOINTS.SND.REQUEST_DETAILS(requestId));
  }

  async createRequest(request: CreateRequestRequest): Promise<SndRequest> {
    return apiClient.post(API_ENDPOINTS.SND.REQUESTS, request);
  }

  async cancelRequest(requestId: string): Promise<void> {
    return apiClient.post(
      `${API_ENDPOINTS.SND.REQUEST_DETAILS(requestId)}/cancel`,
    );
  }

  async getTracking(requestId: string): Promise<TrackingInfo> {
    return apiClient.get(API_ENDPOINTS.SND.REQUEST_TRACKING(requestId));
  }
}

export const sndService = new SndService();
