// Auto-generated API client for MKTCAMPAIGNSGET
import { httpClient } from '@bthwani/http-core';

export class MKTCAMPAIGNSGETClient {
  async mktCampaignsGet(): Promise<any> {
    return httpClient.get('/api/mkt/campaigns/{campaign_id}');
  }

}