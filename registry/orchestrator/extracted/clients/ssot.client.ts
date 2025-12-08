// Auto-generated API client for SSOT
import { httpClient } from '@bthwani/http-core';

export class SSOTClient {
  async decisionscreate(data: any): Promise<any> {
    return httpClient.post('/api/ssot/decisions', data);
  }

  async decisionslist(): Promise<any> {
    return httpClient.get('/api/ssot/decisions');
  }

  async guardsreportget(): Promise<any> {
    return httpClient.get('/api/ssot/guards/report');
  }

  async guardsrun(data: any): Promise<any> {
    return httpClient.post('/api/ssot/guards/run', data);
  }

  async inboundwebhook(data: any): Promise<any> {
    return httpClient.post('/api/ssot/inbound', data);
  }

  async indexget(): Promise<any> {
    return httpClient.get('/api/ssot/index');
  }

  async indexput(data: any): Promise<any> {
    return httpClient.put('/api/ssot/index', data);
  }

  async registrychatslist(): Promise<any> {
    return httpClient.get('/api/ssot/registry/chats');
  }

  async registrypatch(data: any): Promise<any> {
    return httpClient.post('/api/ssot/registry/patch', data);
  }

  async snapshotscreate(data: any): Promise<any> {
    return httpClient.post('/api/ssot/snapshots', data);
  }

}