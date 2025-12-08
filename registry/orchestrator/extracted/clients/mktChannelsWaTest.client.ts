// Auto-generated API client for MKTCHANNELSWATEST
import { httpClient } from '@bthwani/http-core';

export class MKTCHANNELSWATESTClient {
  async mktChannelsWaTest(data: any): Promise<any> {
    return httpClient.post('/api/mkt/channels/whatsapp/test', data);
  }

}