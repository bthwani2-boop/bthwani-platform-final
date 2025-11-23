import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import {
import { colors } from '../../../lib/tokens';

  MrfReport,
  MrfMatch,
  MrfClaim,
  MrfMessage,
  CreateReportRequest,
  CreateClaimRequest,
  SendMessageRequest,
} from '../../types/mrf';

class MrfService {
  // Reports
  async getReports(): Promise<MrfReport[]> {
    return apiClient.get(API_ENDPOINTS.MRF.REPORTS);
  }

  async getReportDetails(reportId: string): Promise<MrfReport> {
    return apiClient.get(API_ENDPOINTS.MRF.REPORT_DETAILS(reportId));
  }

  async createReport(request: CreateReportRequest): Promise<MrfReport> {
    return apiClient.post(API_ENDPOINTS.MRF.REPORTS, request);
  }

  // Matches
  async getMatches(reportId: string): Promise<MrfMatch[]> {
    return apiClient.get(API_ENDPOINTS.MRF.MATCHES(reportId));
  }

  async getMatchDetails(matchId: string): Promise<MrfMatch> {
    return apiClient.get(API_ENDPOINTS.MRF.MATCH_DETAILS(matchId));
  }

  // Claims
  async getClaims(matchId: string): Promise<MrfClaim[]> {
    return apiClient.get(API_ENDPOINTS.MRF.CLAIMS(matchId));
  }

  async createClaim(
    matchId: string,
    request: CreateClaimRequest,
  ): Promise<MrfClaim> {
    return apiClient.post(API_ENDPOINTS.MRF.CLAIMS(matchId), request);
  }

  // Messages
  async getMessages(matchId: string): Promise<MrfMessage[]> {
    return apiClient.get(API_ENDPOINTS.MRF.MATCH_CHAT(matchId));
  }

  async sendMessage(
    matchId: string,
    request: SendMessageRequest,
  ): Promise<MrfMessage> {
    return apiClient.post(API_ENDPOINTS.MRF.MATCH_CHAT(matchId), request);
  }
}

export const mrfService = new MrfService();
