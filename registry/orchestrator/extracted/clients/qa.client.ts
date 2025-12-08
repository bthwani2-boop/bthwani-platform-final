// Auto-generated API client for QA
import { httpClient } from '@bthwani/http-core';

export class QAClient {
  async ciwebhookreceive(data: any): Promise<any> {
    return httpClient.post('/dash/qa/webhooks/ci', data);
  }

  async policiesupdate(data: any): Promise<any> {
    return httpClient.patch('/dash/qa/policies', data);
  }

  async runsapprove(data: any): Promise<any> {
    return httpClient.post('/dash/qa/runs/{run_id}/approve', data);
  }

  async runscreate(data: any): Promise<any> {
    return httpClient.post('/dash/qa/runs', data);
  }

  async runsexecute(data: any): Promise<any> {
    return httpClient.post('/dash/qa/runs/{run_id}/execute', data);
  }

  async runsget(): Promise<any> {
    return httpClient.get('/dash/qa/runs/{run_id}');
  }

  async runshistory(): Promise<any> {
    return httpClient.get('/dash/qa/runs/history');
  }

  async runslist(): Promise<any> {
    return httpClient.get('/dash/qa/runs');
  }

  async runsreject(data: any): Promise<any> {
    return httpClient.post('/dash/qa/runs/{run_id}/reject', data);
  }

  async runsreportdownload(): Promise<any> {
    return httpClient.get('/dash/qa/runs/{run_id}/report');
  }

}