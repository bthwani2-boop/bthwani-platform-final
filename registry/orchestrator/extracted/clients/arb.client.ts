// Auto-generated API client for ARB
import { httpClient } from '@bthwani/http-core';

export class ARBClient {
  async adminconfigget(): Promise<any> {
    return httpClient.get('/api/arb/admin/config');
  }

  async adminconfigupdate(data: any): Promise<any> {
    return httpClient.patch('/api/arb/admin/config', data);
  }

  async adminkpisget(): Promise<any> {
    return httpClient.get('/api/arb/admin/kpis');
  }

  async amendmentsaccept(): Promise<any> {
    return httpClient.post('/api/arb/bookings/{booking_id}/amendments/{amendment_id}/accept');
  }

  async amendmentscreate(data: any): Promise<any> {
    return httpClient.post('/api/arb/bookings/{booking_id}/amendments', data);
  }

  async amendmentslist(): Promise<any> {
    return httpClient.get('/api/arb/bookings/{booking_id}/amendments');
  }

  async amendmentsreject(): Promise<any> {
    return httpClient.post('/api/arb/bookings/{booking_id}/amendments/{amendment_id}/reject');
  }

  async bookingsconfirm(data: any): Promise<any> {
    return httpClient.post('/api/arb/bookings/{booking_id}/confirm', data);
  }

  async bookingscreate(data: any): Promise<any> {
    return httpClient.post('/api/arb/bookings', data);
  }

  async bookingsget(): Promise<any> {
    return httpClient.get('/api/arb/bookings/{booking_id}');
  }

  async bookingslist(): Promise<any> {
    return httpClient.get('/api/arb/bookings');
  }

  async bookingsreject(data: any): Promise<any> {
    return httpClient.post('/api/arb/bookings/{booking_id}/reject', data);
  }

  async bookingsupdatestatus(data: any): Promise<any> {
    return httpClient.post('/api/arb/bookings/{booking_id}', data);
  }

  async bookingsupdatestatusviapath(data: any): Promise<any> {
    return httpClient.post('/api/arb/bookings/{booking_id}/status', data);
  }

  async chatauditget(): Promise<any> {
    return httpClient.get('/api/arb/bookings/{booking_id}/chat/audit');
  }

  async chatescalate(): Promise<any> {
    return httpClient.post('/api/arb/bookings/{booking_id}/chat/escalate');
  }

  async chatmessagescreate(data: any): Promise<any> {
    return httpClient.post('/api/arb/bookings/{booking_id}/chat/messages', data);
  }

  async chatmessageslist(): Promise<any> {
    return httpClient.get('/api/arb/bookings/{booking_id}/chat/messages');
  }

  async disputeescalate(data: any): Promise<any> {
    return httpClient.post('/api/arb/disputes/{dispute_id}/escalate', data);
  }

  async disputemessagesend(data: any): Promise<any> {
    return httpClient.post('/api/arb/disputes/{dispute_id}/messages', data);
  }

}