// Auto-generated API client for MKTCAMPAIGNSCREATE
import { httpClient } from '@bthwani/http-core';

export class MKTCAMPAIGNSCREATEClient {
  async mktCampaignsCreate(data: any): Promise<any> {
    return httpClient.post('/api/mkt/campaigns', data);
  }

}