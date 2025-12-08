// Auto-generated API client for OPS
import { httpClient } from '@bthwani/http-core';

export class OPSClient {
  async dlsauditlogslist(): Promise<any> {
    return httpClient.get('/api/ops/dls/audit/logs');
  }

  async dlsdispatchassign(data: any): Promise<any> {
    return httpClient.post('/api/ops/dls/orders/{order_id}/dispatch/assign', data);
  }

  async dlsdisputeslist(): Promise<any> {
    return httpClient.get('/api/ops/dls/disputes');
  }

  async dlsinboundmessageswebhook(data: any): Promise<any> {
    return httpClient.post('/api/ops/dls/inbound/messages', data);
  }

  async dlsordersget(): Promise<any> {
    return httpClient.get('/api/ops/dls/orders/{order_id}');
  }

  async dlsorderslist(): Promise<any> {
    return httpClient.get('/api/ops/dls/orders');
  }

  async dlspartnernotificationsdispatch(data: any): Promise<any> {
    return httpClient.post('/api/ops/dls/partners/{partner_id}/notifications', data);
  }

  async dlspartnersonboardinglist(): Promise<any> {
    return httpClient.get('/api/ops/dls/partners/onboarding');
  }

  async dlsslabreacheslist(): Promise<any> {
    return httpClient.get('/api/ops/dls/sla/breaches');
  }

  async dlsslotsupdate(data: any): Promise<any> {
    return httpClient.patch('/api/ops/dls/slots/{slot_id}', data);
  }

}