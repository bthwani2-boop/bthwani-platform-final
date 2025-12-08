// Auto-generated API client for MKTCAMPAIGNSLIST
import { httpClient } from '@bthwani/http-core';

export class MKTCAMPAIGNSLISTClient {
  async mktCampaignsList(): Promise<any> {
    return httpClient.get('/api/mkt/campaigns');
  }

}