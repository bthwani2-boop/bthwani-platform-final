// Auto-generated API client for MKTCONSENTOPTOUT
import { httpClient } from '@bthwani/http-core';

export class MKTCONSENTOPTOUTClient {
  async mktConsentOptOut(data: any): Promise<any> {
    return httpClient.post('/api/mkt/consent/opt-out', data);
  }

}