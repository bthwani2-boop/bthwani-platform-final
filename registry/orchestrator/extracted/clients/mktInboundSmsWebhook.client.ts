// Auto-generated API client for MKTINBOUNDSMSWEBHOOK
import { httpClient } from '@bthwani/http-core';

export class MKTINBOUNDSMSWEBHOOKClient {
  async mktInboundSmsWebhook(data: any): Promise<any> {
    return httpClient.post('/api/mkt/webhooks/inbound/sms', data);
  }

}