// Auto-generated API client for ESF
import { httpClient } from '@bthwani/http-core';

export class ESFClient {
  async adminalertsget(): Promise<any> {
    return httpClient.get('/esf/admin/alerts');
  }

  async adminconfigget(): Promise<any> {
    return httpClient.get('/esf/admin/config');
  }

  async adminconfigupdate(data: any): Promise<any> {
    return httpClient.patch('/esf/admin/config', data);
  }

  async adminmetricsget(): Promise<any> {
    return httpClient.get('/esf/admin/metrics');
  }

  async adminrequestssearch(): Promise<any> {
    return httpClient.get('/esf/admin/requests');
  }

  async donoravailabilityupdate(data: any): Promise<any> {
    return httpClient.patch('/esf/me/availability', data);
  }

  async donormatchesinbox(): Promise<any> {
    return httpClient.get('/esf/matches/inbox');
  }

  async health(): Promise<any> {
    return httpClient.get('/esf/health');
  }

  async matchaccept(): Promise<any> {
    return httpClient.patch('/esf/matches/{match_id}/accept');
  }

  async matchdecline(): Promise<any> {
    return httpClient.patch('/esf/matches/{match_id}/decline');
  }

  async meprofileget(): Promise<any> {
    return httpClient.get('/esf/me/profile');
  }

  async requestcreate(data: any): Promise<any> {
    return httpClient.post('/esf/requests', data);
  }

  async requestget(): Promise<any> {
    return httpClient.get('/esf/requests/{request_id}');
  }

  async requestmessagecreate(data: any): Promise<any> {
    return httpClient.post('/esf/requests/{request_id}/messages', data);
  }

  async requestmessageslist(): Promise<any> {
    return httpClient.get('/esf/requests/{request_id}/messages');
  }

  async requestslist(): Promise<any> {
    return httpClient.get('/esf/requests');
  }

  async supportactionapply(data: any): Promise<any> {
    return httpClient.post('/esf/support/actions', data);
  }

  async supportmessageslist(): Promise<any> {
    return httpClient.get('/esf/support/requests/{request_id}/messages');
  }

  async supportrequestdetail(): Promise<any> {
    return httpClient.get('/esf/support/requests/{request_id}');
  }

}