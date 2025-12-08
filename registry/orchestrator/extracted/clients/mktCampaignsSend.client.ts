// Auto-generated API client for MKTCAMPAIGNSSEND
import { httpClient } from '@bthwani/http-core';

export class MKTCAMPAIGNSSENDClient {
  async mktCampaignsSend(data: any): Promise<any> {
    return httpClient.post('/api/mkt/campaigns/{campaign_id}/send', data);
  }

}