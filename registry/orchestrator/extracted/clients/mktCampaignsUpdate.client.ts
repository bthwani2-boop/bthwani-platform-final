// Auto-generated API client for MKTCAMPAIGNSUPDATE
import { httpClient } from '@bthwani/http-core';

export class MKTCAMPAIGNSUPDATEClient {
  async mktCampaignsUpdate(data: any): Promise<any> {
    return httpClient.patch('/api/mkt/campaigns/{campaign_id}', data);
  }

}