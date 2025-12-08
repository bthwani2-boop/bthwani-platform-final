// Auto-generated API client for CRM
import { httpClient } from '@bthwani/http-core';

export class CRMClient {
  async customerget(): Promise<any> {
    return httpClient.get('/api/crm/customers/{customer_id}');
  }

  async customerunmaskapprove(data: any): Promise<any> {
    return httpClient.post('/api/crm/unmask/{request_id}/approve', data);
  }

  async customerunmaskrequest(data: any): Promise<any> {
    return httpClient.post('/api/crm/customers/{customer_id}/unmask-request', data);
  }

  async customerssearch(): Promise<any> {
    return httpClient.get('/api/crm/customers');
  }

  async exportmasked(data: any): Promise<any> {
    return httpClient.post('/api/crm/exports/masked', data);
  }

  async exportunmaskeddryrun(data: any): Promise<any> {
    return httpClient.post('/api/crm/exports/unmasked/dry-run', data);
  }

  async inboundwebhook(data: any): Promise<any> {
    return httpClient.post('/api/crm/inbound/messages', data);
  }

  async reportsgenerate(data: any): Promise<any> {
    return httpClient.post('/api/crm/reports', data);
  }

  async reportslist(): Promise<any> {
    return httpClient.get('/api/crm/reports');
  }

  async supportchatredact(data: any): Promise<any> {
    return httpClient.post('/crm/support/tickets/{ticket_id}/chat/redact', data);
  }

  async supportexportmasked(data: any): Promise<any> {
    return httpClient.post('/crm/support/export/masked', data);
  }

  async supportinboundwebhook(data: any): Promise<any> {
    return httpClient.post('/crm/support/inbound/events', data);
  }

  async supportticketassign(data: any): Promise<any> {
    return httpClient.post('/crm/support/tickets/{ticket_id}/assign', data);
  }

  async supportticketattachmentupload(data: any): Promise<any> {
    return httpClient.post('/crm/support/tickets/{ticket_id}/attachments', data);
  }

  async supportticketget(): Promise<any> {
    return httpClient.get('/crm/support/tickets/{ticket_id}');
  }

  async supportticketnotescreate(data: any): Promise<any> {
    return httpClient.post('/crm/support/tickets/{ticket_id}/notes', data);
  }

  async supportticketnoteslist(): Promise<any> {
    return httpClient.get('/crm/support/tickets/{ticket_id}/notes');
  }

  async supportticketstatusupdate(data: any): Promise<any> {
    return httpClient.patch('/crm/support/tickets/{ticket_id}/status', data);
  }

  async supportticketslist(): Promise<any> {
    return httpClient.get('/crm/support/tickets');
  }

  async ticketassign(data: any): Promise<any> {
    return httpClient.post('/api/crm/tickets/{ticket_id}/assign', data);
  }

}