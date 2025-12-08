// Auto-generated API client for NOTIF
import { httpClient } from '@bthwani/http-core';

export class NOTIFClient {
  async preferencesget(): Promise<any> {
    return httpClient.get('/api/notif/preference');
  }

  async preferencesupdate(data: any): Promise<any> {
    return httpClient.patch('/api/notif/preference', data);
  }

  async settingget(): Promise<any> {
    return httpClient.get('/api/notif/settings');
  }

  async settingupdate(data: any): Promise<any> {
    return httpClient.patch('/api/notif/settings', data);
  }

}