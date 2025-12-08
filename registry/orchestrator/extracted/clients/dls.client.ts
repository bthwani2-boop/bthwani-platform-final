// Auto-generated API client for DLS
import { httpClient } from '@bthwani/http-core';

export class DLSClient {
  async adminorderforcereassign(data: any): Promise<any> {
    return httpClient.post('/api/dls/admin/orders/{orderId}/force-reassign', data);
  }

  async adminpricingprofileslist(): Promise<any> {
    return httpClient.get('/api/dls/admin/pricing/profiles');
  }

  async adminpricingprofilesupdate(data: any): Promise<any> {
    return httpClient.patch('/api/dls/admin/pricing/profiles/{profileId}', data);
  }

  async bikpisget(): Promise<any> {
    return httpClient.get('/api/dls/bi/kpis');
  }

  async cancelreasonslist(): Promise<any> {
    return httpClient.get('/api/dls/cancel-reasons');
  }

  async capavailabilityset(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/availability', data);
  }

  async capchatlist(): Promise<any> {
    return httpClient.get('/api/dls/captain/orders/{order_id}/chat/messages');
  }

  async capchatreadack(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/orders/{order_id}/chat/read-ack', data);
  }

  async capchatsend(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/orders/{order_id}/chat/messages', data);
  }

  async capearningsget(): Promise<any> {
    return httpClient.get('/api/dls/captain/earnings');
  }

  async caplocationupdate(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/location', data);
  }

  async capordersaccept(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/orders/{order_id}/accept', data);
  }

  async capordersarrivedcustomer(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/orders/{order_id}/arrived-customer', data);
  }

  async capordersarrivedstore(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/orders/{order_id}/arrived-store', data);
  }

  async capordersdelivered(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/orders/{order_id}/delivered', data);
  }

  async capordersget(): Promise<any> {
    return httpClient.get('/api/dls/captain/orders/{order_id}');
  }

  async caporderslist(): Promise<any> {
    return httpClient.get('/api/dls/captain/orders');
  }

  async caporderspickedup(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/orders/{order_id}/picked-up', data);
  }

  async capordersreject(data: any): Promise<any> {
    return httpClient.post('/api/dls/captain/orders/{order_id}/reject', data);
  }

  async caporderstimelineget(): Promise<any> {
    return httpClient.get('/api/dls/captain/orders/{order_id}/timeline');
  }

}