// Auto-generated API client for KNZ
import { httpClient } from '@bthwani/http-core';

export class KNZClient {
  async admincreatecategory(data: any): Promise<any> {
    return httpClient.post('/knz/admin/categories', data);
  }

  async admincreatefeeprofile(data: any): Promise<any> {
    return httpClient.post('/knz/admin/fees', data);
  }

  async admindisablecategory(): Promise<any> {
    return httpClient.post('/knz/admin/categories/{category_id}/disable');
  }

  async adminenablecategory(): Promise<any> {
    return httpClient.post('/knz/admin/categories/{category_id}/enable');
  }

  async adminfindfeeprofilesbyscope(): Promise<any> {
    return httpClient.get('/knz/admin/fees/scope/{scope}');
  }

  async admingetabusereport(): Promise<any> {
    return httpClient.get('/knz/admin/abuse/reports/{id}');
  }

  async admingetcategory(): Promise<any> {
    return httpClient.get('/knz/admin/categories/{category_id}');
  }

  async admingetfeeprofile(): Promise<any> {
    return httpClient.get('/knz/admin/fees/{id}');
  }

  async adminlistabusereports(): Promise<any> {
    return httpClient.get('/knz/admin/abuse/reports');
  }

  async adminlistcategories(): Promise<any> {
    return httpClient.get('/knz/admin/categories');
  }

  async adminlistfeeprofiles(): Promise<any> {
    return httpClient.get('/knz/admin/fees');
  }

  async adminmoderatelisting(data: any): Promise<any> {
    return httpClient.post('/knz/admin/abuse/listings/{id}/moderate', data);
  }

  async adminresolveabusereport(data: any): Promise<any> {
    return httpClient.put('/knz/admin/abuse/reports/{id}/resolve', data);
  }

  async adminupdatecategory(data: any): Promise<any> {
    return httpClient.put('/knz/admin/categories/{category_id}', data);
  }

  async adminupdatefeeprofile(data: any): Promise<any> {
    return httpClient.put('/knz/admin/fees/{id}', data);
  }

  async cancelorder(): Promise<any> {
    return httpClient.post('/knz/orders/{id}/cancel');
  }

  async createabusereport(data: any): Promise<any> {
    return httpClient.post('/knz/reports', data);
  }

  async createorder(data: any): Promise<any> {
    return httpClient.post('/knz/orders', data);
  }

  async dispatchdls(): Promise<any> {
    return httpClient.post('/knz/orders/{id}/dispatch-dls');
  }

  async exportdata(data: any): Promise<any> {
    return httpClient.post('/knz/export', data);
  }

}