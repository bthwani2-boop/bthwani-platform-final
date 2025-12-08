// Auto-generated API client for MKTSUBSCRIBERSLIST
import { httpClient } from '@bthwani/http-core';

export class MKTSUBSCRIBERSLISTClient {
  async mktSubscribersList(): Promise<any> {
    return httpClient.get('/api/mkt/subscribers');
  }

}