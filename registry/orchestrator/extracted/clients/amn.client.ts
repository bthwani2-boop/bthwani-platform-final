// Auto-generated API client for AMN
import { httpClient } from '@bthwani/http-core';

export class AMNClient {
  async captainnegotiationrespond(data: any): Promise<any> {
    return httpClient.post('/api/amn/captain/negotiations/{id}/respond', data);
  }

  async captainnegotiationslist(): Promise<any> {
    return httpClient.get('/api/amn/captain/negotiations');
  }

  async captainofferaccept(data: any): Promise<any> {
    return httpClient.post('/api/amn/captain/offers/{offer_id}/accept', data);
  }

  async captainofferslist(): Promise<any> {
    return httpClient.get('/api/amn/captain/offers');
  }

  async captaintripget(): Promise<any> {
    return httpClient.get('/api/amn/captain/trips/{trip_id}');
  }

  async captaintripupdatestatus(data: any): Promise<any> {
    return httpClient.post('/api/amn/captain/trips/{trip_id}/status', data);
  }

  async captaintripslist(): Promise<any> {
    return httpClient.get('/api/amn/captain/trips');
  }

  async negotiationget(): Promise<any> {
    return httpClient.get('/api/amn/negotiations/{id}');
  }

  async negotiationproposenext(data: any): Promise<any> {
    return httpClient.post('/api/amn/negotiations/{id}/propose', data);
  }

  async negotiationstart(data: any): Promise<any> {
    return httpClient.post('/api/amn/negotiations', data);
  }

  async placesautocomplete(): Promise<any> {
    return httpClient.get('/api/amn/places/suggestions');
  }

  async quotecreate(data: any): Promise<any> {
    return httpClient.post('/api/amn/quotes', data);
  }

  async tripaccept(data: any): Promise<any> {
    return httpClient.post('/api/amn/driver/trips/{trip_id}/accept', data);
  }

  async tripcancel(data: any): Promise<any> {
    return httpClient.post('/api/amn/trips/{trip_id}/cancel', data);
  }

  async tripconfirmpayment(data: any): Promise<any> {
    return httpClient.post('/api/amn/driver/trips/{trip_id}/payment-confirm', data);
  }

  async tripcreate(data: any): Promise<any> {
    return httpClient.post('/api/amn/trips', data);
  }

  async tripget(): Promise<any> {
    return httpClient.get('/api/amn/trips/{trip_id}');
  }

  async tripgetassigned(): Promise<any> {
    return httpClient.get('/api/amn/driver/trips/{trip_id}');
  }

  async tripofferaccept(): Promise<any> {
    return httpClient.post('/api/amn/trips/{trip_id}/offers/{offer_id}/accept');
  }

  async tripoffercreate(data: any): Promise<any> {
    return httpClient.post('/api/amn/trips/{trip_id}/offers', data);
  }

}