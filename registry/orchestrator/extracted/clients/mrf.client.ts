// Auto-generated API client for MRF
import { httpClient } from '@bthwani/http-core';

export class MRFClient {
  async adminclaimapprove(): Promise<any> {
    return httpClient.post('/api/mrf/admin/claims/{id}/approve');
  }

  async adminclaimget(): Promise<any> {
    return httpClient.get('/api/mrf/admin/claims/{id}');
  }

  async adminclaimreject(data: any): Promise<any> {
    return httpClient.post('/api/mrf/admin/claims/{id}/reject', data);
  }

  async adminclaimslist(): Promise<any> {
    return httpClient.get('/api/mrf/admin/claims');
  }

  async adminreportget(): Promise<any> {
    return httpClient.get('/api/mrf/admin/reports/{id}');
  }

  async adminreportstatusupdate(data: any): Promise<any> {
    return httpClient.post('/api/mrf/admin/reports/{id}/status', data);
  }

  async adminreportslist(): Promise<any> {
    return httpClient.get('/api/mrf/admin/reports');
  }

  async claimcreate(data: any): Promise<any> {
    return httpClient.post('/api/mrf/matches/{id}/claims', data);
  }

  async health(): Promise<any> {
    return httpClient.get('/api/mrf/health');
  }

  async matchrespond(data: any): Promise<any> {
    return httpClient.post('/api/mrf/matches/{id}/respond', data);
  }

  async messagecreate(data: any): Promise<any> {
    return httpClient.post('/api/mrf/matches/{id}/messages', data);
  }

  async messageslist(): Promise<any> {
    return httpClient.get('/api/mrf/matches/{id}/messages');
  }

  async reportcreate(data: any): Promise<any> {
    return httpClient.post('/api/mrf/reports', data);
  }

  async reportget(): Promise<any> {
    return httpClient.get('/api/mrf/reports/{id}');
  }

  async reportmatcheslist(): Promise<any> {
    return httpClient.get('/api/mrf/reports/{id}/matches');
  }

  async reportslist(): Promise<any> {
    return httpClient.get('/api/mrf/reports');
  }

  async supportclaimget(): Promise<any> {
    return httpClient.get('/api/mrf/support/claims/{id}');
  }

  async supportmatchget(): Promise<any> {
    return httpClient.get('/api/mrf/support/matches/{id}');
  }

  async supportreportget(): Promise<any> {
    return httpClient.get('/api/mrf/support/reports/{id}');
  }

  async supportreportslist(): Promise<any> {
    return httpClient.get('/api/mrf/support/reports');
  }

}