// Auto-generated API client for SUPPORT
import { httpClient } from '@bthwani/http-core';

export class SUPPORTClient {
  async calldetail(): Promise<any> {
    return httpClient.get('/api/support/calls/{call_id}');
  }

  async calllist(): Promise<any> {
    return httpClient.get('/api/support/calls');
  }

  async chatinit(data: any): Promise<any> {
    return httpClient.post('/api/support/chats', data);
  }

  async chatmessages(): Promise<any> {
    return httpClient.get('/api/support/chats/{chat_id}/messages');
  }

  async chatreply(data: any): Promise<any> {
    return httpClient.post('/api/support/chats/{chat_id}/messages', data);
  }

  async faqlist(): Promise<any> {
    return httpClient.get('/api/support/faqs');
  }

  async ticketopen(data: any): Promise<any> {
    return httpClient.post('/api/support/tickets', data);
  }

  async ticketstatus(): Promise<any> {
    return httpClient.get('/api/support/tickets/{ticket_id}');
  }

}