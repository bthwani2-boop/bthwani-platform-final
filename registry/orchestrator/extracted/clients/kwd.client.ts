// Auto-generated API client for KWD
import { httpClient } from '@bthwani/http-core';

export class KWDClient {
  async admincatalog(): Promise<any> {
    return httpClient.get('/api/kawader/admin/catalog/skills');
  }

  async admincatalogupdate(data: any): Promise<any> {
    return httpClient.patch('/api/kawader/admin/catalog/skills', data);
  }

  async adminlistingdecision(data: any): Promise<any> {
    return httpClient.post('/api/kawader/admin/listings/{id}/decision', data);
  }

  async adminlistingsreview(): Promise<any> {
    return httpClient.get('/api/kawader/admin/listings');
  }

  async adminrankingconfig(): Promise<any> {
    return httpClient.get('/api/kawader/admin/ranking/config');
  }

  async adminrankingupdate(data: any): Promise<any> {
    return httpClient.patch('/api/kawader/admin/ranking/config', data);
  }

  async applicationcreate(data: any): Promise<any> {
    return httpClient.post('/api/kawader/applications', data);
  }

  async applicationlist(): Promise<any> {
    return httpClient.get('/api/kawader/applications');
  }

  async applicationstatus(): Promise<any> {
    return httpClient.get('/api/kawader/applications/{application_id}');
  }

  async favoritetoggle(data: any): Promise<any> {
    return httpClient.post('/api/kawader/{id}/favorite', data);
  }

  async favoriteslist(): Promise<any> {
    return httpClient.get('/api/kawader/favorites');
  }

  async listingcreate(data: any): Promise<any> {
    return httpClient.post('/api/kawader', data);
  }

  async listingdelete(): Promise<any> {
    return httpClient.delete('/api/kawader/{id}');
  }

  async listingget(): Promise<any> {
    return httpClient.get('/api/kawader/{id}');
  }

  async listingreport(data: any): Promise<any> {
    return httpClient.post('/api/kawader/{id}/report', data);
  }

  async listingupdate(data: any): Promise<any> {
    return httpClient.patch('/api/kawader/{id}', data);
  }

  async listingssearch(): Promise<any> {
    return httpClient.get('/api/kawader/search');
  }

  async supportactionapply(data: any): Promise<any> {
    return httpClient.post('/api/kawader/support/actions', data);
  }

  async supportlistingdetail(): Promise<any> {
    return httpClient.get('/api/kawader/support/listings/{id}');
  }

  async supportreportsinbox(): Promise<any> {
    return httpClient.get('/api/kawader/support/reports');
  }

}