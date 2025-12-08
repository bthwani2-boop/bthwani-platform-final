// Auto-generated API client for PAY
import { httpClient } from '@bthwani/http-core';

export class PAYClient {
  async confirm(data: any): Promise<any> {
    return httpClient.post('/pay/confirm', data);
  }

}