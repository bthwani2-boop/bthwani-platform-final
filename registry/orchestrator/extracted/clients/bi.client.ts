// Auto-generated API client for BI
import { httpClient } from '@bthwani/http-core';

export class BIClient {
  async alertscreate(data: any): Promise<any> {
    return httpClient.post('/api/bi/alerts', data);
  }

  async alertslist(): Promise<any> {
    return httpClient.get('/api/bi/alerts');
  }

  async alertsupdate(data: any): Promise<any> {
    return httpClient.patch('/api/bi/alerts/{id}', data);
  }

  async dashboardsget(): Promise<any> {
    return httpClient.get('/api/bi/dashboards/{id}');
  }

  async dashboardslist(): Promise<any> {
    return httpClient.get('/api/bi/dashboards');
  }

  async exportscreate(data: any): Promise<any> {
    return httpClient.post('/api/bi/exports', data);
  }

  async exportsget(): Promise<any> {
    return httpClient.get('/api/bi/exports/{job_id}');
  }

  async metricslist(): Promise<any> {
    return httpClient.get('/api/bi/metrics');
  }

  async querieslist(): Promise<any> {
    return httpClient.get('/api/bi/queries');
  }

  async queryrun(data: any): Promise<any> {
    return httpClient.post('/api/bi/queries/run', data);
  }

  async reportscreate(data: any): Promise<any> {
    return httpClient.post('/api/bi/reports', data);
  }

  async reportslist(): Promise<any> {
    return httpClient.get('/api/bi/reports');
  }

  async widgetchart(): Promise<any> {
    return httpClient.get('/api/bi/widgets/{widget_id}/chart');
  }

}