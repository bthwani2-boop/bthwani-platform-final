// Auto-generated API client for MKTCONSENTOPTIN
import { httpClient } from '@bthwani/http-core';

export class MKTCONSENTOPTINClient {
  async mktConsentOptIn(data: any): Promise<any> {
    return httpClient.post('/api/mkt/consent/opt-in', data);
  }

}