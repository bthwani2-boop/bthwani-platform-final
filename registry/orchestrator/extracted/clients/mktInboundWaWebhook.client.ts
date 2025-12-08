// Auto-generated API client for MKTINBOUNDWAWEBHOOK
import { httpClient } from '@bthwani/http-core';

export class MKTINBOUNDWAWEBHOOKClient {
  async mktInboundWaWebhook(data: any): Promise<any> {
    return httpClient.post('/api/mkt/webhooks/inbound/whatsapp', data);
  }

}