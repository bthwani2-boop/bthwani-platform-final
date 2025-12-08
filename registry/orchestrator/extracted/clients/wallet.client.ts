// Auto-generated API client for WALLET
import { httpClient } from '@bthwani/http-core';

export class WALLETClient {
  async captureadjust(data: any): Promise<any> {
    return httpClient.post('/wallet/captures/adjust', data);
  }

  async intentscreate(data: any): Promise<any> {
    return httpClient.post('/wallet/intents', data);
  }

  async intentsget(): Promise<any> {
    return httpClient.get('/wallet/intents/{id}');
  }

}