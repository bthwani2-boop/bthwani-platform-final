// Auto-generated API client for MKTCHANNELSSMSTEST
import { httpClient } from '@bthwani/http-core';

export class MKTCHANNELSSMSTESTClient {
  async mktChannelsSmsTest(data: any): Promise<any> {
    return httpClient.post('/api/mkt/channels/sms/test', data);
  }

}