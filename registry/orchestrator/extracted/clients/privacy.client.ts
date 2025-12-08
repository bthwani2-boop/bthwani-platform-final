// Auto-generated API client for PRIVACY
import { httpClient } from '@bthwani/http-core';

export class PRIVACYClient {
  async consentget(): Promise<any> {
    return httpClient.get('/api/privacy/consent');
  }

  async consentupdate(data: any): Promise<any> {
    return httpClient.patch('/api/privacy/consent', data);
  }

  async get(): Promise<any> {
    return httpClient.get('/api/privacy/settings');
  }

  async sessionrevoke(): Promise<any> {
    return httpClient.post('/api/privacy/sessions/{session_id}/revoke');
  }

  async sessionslist(): Promise<any> {
    return httpClient.get('/api/privacy/sessions');
  }

  async update(data: any): Promise<any> {
    return httpClient.patch('/api/privacy/settings', data);
  }

}