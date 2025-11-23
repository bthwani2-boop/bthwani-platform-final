import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import { KwdJob, CreateJobRequest, ReportAbuseRequest } from '../../types/kwd';
import { colors } from '../../../lib/tokens';


class KwdService {
  async searchJobs(
    query: string,
    params?: { category?: string; location?: string },
  ): Promise<KwdJob[]> {
    return apiClient.get(API_ENDPOINTS.KWD.SEARCH, {
      params: { q: query, ...params },
    });
  }

  async getJobDetails(jobId: string): Promise<KwdJob> {
    return apiClient.get(API_ENDPOINTS.KWD.DETAILS(jobId));
  }

  async createJob(request: CreateJobRequest): Promise<KwdJob> {
    return apiClient.post(API_ENDPOINTS.KWD.CREATE, request);
  }

  async reportAbuse(jobId: string, request: ReportAbuseRequest): Promise<void> {
    return apiClient.post(API_ENDPOINTS.KWD.REPORT(jobId), request);
  }
}

export const kwdService = new KwdService();
