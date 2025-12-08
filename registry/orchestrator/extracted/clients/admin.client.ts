// Auto-generated API client for ADMIN
import { httpClient } from '@bthwani/http-core';

export class ADMINClient {
  async decisionslist(): Promise<any> {
    return httpClient.get('/admin/decisions');
  }

  async featureflagtoggle(data: any): Promise<any> {
    return httpClient.post('/admin/feature-flags/{flag}/toggle', data);
  }

  async featureflagslist(): Promise<any> {
    return httpClient.get('/admin/feature-flags');
  }

  async partnerapprove(data: any): Promise<any> {
    return httpClient.post('/admin/partners/{partner_id}/approve', data);
  }

  async partnerget(): Promise<any> {
    return httpClient.get('/admin/partners/{partner_id}');
  }

  async partnerreject(data: any): Promise<any> {
    return httpClient.post('/admin/partners/{partner_id}/reject', data);
  }

  async runtimevardelete(): Promise<any> {
    return httpClient.delete('/admin/runtime/vars/{key}');
  }

  async runtimevarupsert(data: any): Promise<any> {
    return httpClient.put('/admin/runtime/vars/{key}', data);
  }

  async runtimevarslist(): Promise<any> {
    return httpClient.get('/admin/runtime/vars');
  }

  async userroleassign(data: any): Promise<any> {
    return httpClient.post('/admin/users/{user_id}/roles', data);
  }

  async userslist(): Promise<any> {
    return httpClient.get('/admin/users');
  }

}