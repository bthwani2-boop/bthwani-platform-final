// Auto-generated API client for ASSETS
import { httpClient } from '@bthwani/http-core';

export class ASSETSClient {
  async calculatedepreciation(data: any): Promise<any> {
    return httpClient.post('/assets/depreciation/calculate', data);
  }

  async createasset(data: any): Promise<any> {
    return httpClient.post('/assets/assets', data);
  }

  async getasset(): Promise<any> {
    return httpClient.get('/assets/assets/{id}');
  }

  async listassets(): Promise<any> {
    return httpClient.get('/assets/assets');
  }

}