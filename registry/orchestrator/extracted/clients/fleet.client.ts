// Auto-generated API client for FLEET
import { httpClient } from '@bthwani/http-core';

export class FLEETClient {
  async assignorder(data: any): Promise<any> {
    return httpClient.post('/api/fleet/dispatch/orders/{order_id}/assign', data);
  }

  async captainapprove(data: any): Promise<any> {
    return httpClient.post('/api/fleet/captains/{captain_id}/approve', data);
  }

  async captainforceoffline(data: any): Promise<any> {
    return httpClient.post('/api/fleet/captains/{captain_id}/force-offline', data);
  }

  async captainreject(data: any): Promise<any> {
    return httpClient.post('/api/fleet/captains/{captain_id}/reject', data);
  }

  async captainreviewget(): Promise<any> {
    return httpClient.get('/api/fleet/captains/{captain_id}');
  }

  async inboundlocationwebhook(data: any): Promise<any> {
    return httpClient.post('/api/fleet/inbound/location', data);
  }

  async incidentcreate(data: any): Promise<any> {
    return httpClient.post('/api/fleet/incidents', data);
  }

  async incidentslist(): Promise<any> {
    return httpClient.get('/api/fleet/incidents');
  }

  async livelocationslist(): Promise<any> {
    return httpClient.get('/api/fleet/live/locations');
  }

  async reassignorder(data: any): Promise<any> {
    return httpClient.post('/api/fleet/dispatch/orders/{order_id}/reassign', data);
  }

  async shiftassign(data: any): Promise<any> {
    return httpClient.post('/api/fleet/shifts/{shift_id}/assign', data);
  }

  async shiftslist(): Promise<any> {
    return httpClient.get('/api/fleet/shifts');
  }

  async unassignedorderslist(): Promise<any> {
    return httpClient.get('/api/fleet/dispatch/unassigned');
  }

}