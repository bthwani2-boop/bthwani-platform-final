// Auto-generated API client for SND
import { httpClient } from '@bthwani/http-core';

export class SNDClient {
  async messagecreate(data: any): Promise<any> {
    return httpClient.post('/api/snd/requests/{request_id}/messages', data);
  }

  async messagecreatecaptain(data: any): Promise<any> {
    return httpClient.post('/api/snd/captain/requests/{request_id}/messages', data);
  }

  async messageslist(): Promise<any> {
    return httpClient.get('/api/snd/requests/{request_id}/messages');
  }

  async messageslistcaptain(): Promise<any> {
    return httpClient.get('/api/snd/captain/requests/{request_id}/messages');
  }

  async providerdashboard(): Promise<any> {
    return httpClient.get('/api/snd/provider/dashboard');
  }

  async providerearnings(): Promise<any> {
    return httpClient.get('/api/snd/provider/earnings');
  }

  async providermessagecreate(data: any): Promise<any> {
    return httpClient.post('/api/snd/provider/requests/{request_id}/messages', data);
  }

  async providermessageslist(): Promise<any> {
    return httpClient.get('/api/snd/provider/requests/{request_id}/messages');
  }

  async providerpayoutrequest(data: any): Promise<any> {
    return httpClient.post('/api/snd/provider/payouts', data);
  }

  async providerrequestaccept(): Promise<any> {
    return httpClient.post('/api/snd/provider/requests/{request_id}/accept');
  }

  async providerrequestcomplete(data: any): Promise<any> {
    return httpClient.post('/api/snd/provider/requests/{request_id}/complete', data);
  }

  async providerrequestget(): Promise<any> {
    return httpClient.get('/api/snd/provider/requests/{request_id}');
  }

  async providerrequeststatusupdate(data: any): Promise<any> {
    return httpClient.patch('/api/snd/provider/requests/{request_id}/status', data);
  }

  async providerrequestslist(): Promise<any> {
    return httpClient.get('/api/snd/provider/requests');
  }

  async requestacceptcaptain(): Promise<any> {
    return httpClient.post('/api/snd/captain/requests/{request_id}/accept');
  }

  async requestassign(): Promise<any> {
    return httpClient.post('/api/snd/requests/{request_id}/assign');
  }

  async requestcancel(data: any): Promise<any> {
    return httpClient.post('/api/snd/requests/{request_id}/cancel', data);
  }

  async requestclosewithcode(data: any): Promise<any> {
    return httpClient.post('/api/snd/requests/{request_id}/close', data);
  }

  async requestcomplete(data: any): Promise<any> {
    return httpClient.post('/api/snd/requests/{request_id}/complete', data);
  }

  async requestgenerateclosecode(): Promise<any> {
    return httpClient.post('/api/snd/captain/requests/{request_id}/close-code');
  }

}