// Auto-generated API client for MKTSUBSCRIBERSIMPORT
import { httpClient } from '@bthwani/http-core';

export class MKTSUBSCRIBERSIMPORTClient {
  async mktSubscribersImport(data: any): Promise<any> {
    return httpClient.post('/api/mkt/subscribers/import', data);
  }

}