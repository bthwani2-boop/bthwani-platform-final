// Auto-generated API client for PARTNER
import { httpClient } from '@bthwani/http-core';

export class PARTNERClient {
  async authlogin(data: any): Promise<any> {
    return httpClient.post('/partner/auth/login', data);
  }

  async authrefresh(data: any): Promise<any> {
    return httpClient.post('/partner/auth/refresh', data);
  }

  async bookingchatmessagescreate(data: any): Promise<any> {
    return httpClient.post('/partner/bookings/{booking_id}/chat/messages', data);
  }

  async bookingchatmessageslist(): Promise<any> {
    return httpClient.get('/partner/bookings/{booking_id}/chat/messages');
  }

  async bookingsconfirm(): Promise<any> {
    return httpClient.post('/partner/bookings/{booking_id}/confirm');
  }

  async bookingsget(): Promise<any> {
    return httpClient.get('/partner/bookings/{booking_id}');
  }

  async bookingslist(): Promise<any> {
    return httpClient.get('/partner/bookings');
  }

  async bookingsreject(data: any): Promise<any> {
    return httpClient.post('/partner/bookings/{booking_id}/reject', data);
  }

  async brancheslist(): Promise<any> {
    return httpClient.get('/partner/branches');
  }

  async chatmessagescreate(data: any): Promise<any> {
    return httpClient.post('/partner/orders/{order_id}/chat/messages', data);
  }

  async chatmessageslist(): Promise<any> {
    return httpClient.get('/partner/orders/{order_id}/chat/messages');
  }

  async chatmessagessend(data: any): Promise<any> {
    return httpClient.post('/api/partner/stores/{store_id}/chat/threads/{thread_id}/messages', data);
  }

  async chatthreadslist(): Promise<any> {
    return httpClient.get('/api/partner/stores/{store_id}/chat/threads');
  }

  async couponscreate(data: any): Promise<any> {
    return httpClient.post('/api/partner/stores/{store_id}/coupons', data);
  }

  async couponslist(): Promise<any> {
    return httpClient.get('/api/partner/stores/{store_id}/coupons');
  }

  async deliverymodesset(data: any): Promise<any> {
    return httpClient.put('/api/partner/stores/{store_id}/delivery-modes', data);
  }

  async driverslist(): Promise<any> {
    return httpClient.get('/api/partner/drivers');
  }

  async financebalance(): Promise<any> {
    return httpClient.get('/api/partner/finance/balance');
  }

  async financepayment(data: any): Promise<any> {
    return httpClient.post('/api/partner/finance/payments', data);
  }

  async financereports(): Promise<any> {
    return httpClient.get('/api/partner/finance/reports');
  }

}