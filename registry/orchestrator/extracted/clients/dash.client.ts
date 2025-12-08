// Auto-generated API client for DASH
import { httpClient } from '@bthwani/http-core';

export class DASHClient {
  async adminauditsearch(): Promise<any> {
    return httpClient.get('/admin/audit/logs');
  }

  async adminfinsettlementapprove(data: any): Promise<any> {
    return httpClient.post('/admin/fin/settlements/{batch_id}/approve', data);
  }

  async adminfinsettlementcreate(data: any): Promise<any> {
    return httpClient.post('/admin/fin/settlements', data);
  }

  async adminmetricsget(): Promise<any> {
    return httpClient.get('/admin/metrics');
  }

  async adminordersget(): Promise<any> {
    return httpClient.get('/admin/dls/orders/{order_id}');
  }

  async adminorderslist(): Promise<any> {
    return httpClient.get('/admin/dls/orders');
  }

  async adminpartnerscreate(data: any): Promise<any> {
    return httpClient.post('/admin/partners', data);
  }

  async adminpartnerslist(): Promise<any> {
    return httpClient.get('/admin/partners');
  }

  async adminpartnersupdate(data: any): Promise<any> {
    return httpClient.patch('/admin/partners/{partner_id}', data);
  }

  async adminruntimevarsupdate(data: any): Promise<any> {
    return httpClient.patch('/admin/runtime/vars', data);
  }

  async adminsecurityrotatekeys(data: any): Promise<any> {
    return httpClient.post('/admin/security/rotate-keys', data);
  }

}