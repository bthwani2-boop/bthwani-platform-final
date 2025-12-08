// Auto-generated API client for WLT
import { httpClient } from '@bthwani/http-core';

export class WLTClient {
  async accountcreate(data: any): Promise<any> {
    return httpClient.post('/api/wlt/accounts', data);
  }

  async accountlimits(): Promise<any> {
    return httpClient.get('/api/wlt/accounts/{account_id}/limits');
  }

  async accountstatements(): Promise<any> {
    return httpClient.get('/api/wlt/accounts/{account_id}/statements');
  }

  async accountstatus(): Promise<any> {
    return httpClient.get('/api/wlt/accounts/{account_id}/status');
  }

  async accountsbalance(): Promise<any> {
    return httpClient.get('/wallet/accounts/{account_id}/balance');
  }

  async accountslist(): Promise<any> {
    return httpClient.get('/api/wlt/accounts');
  }

  async accountstransactions(): Promise<any> {
    return httpClient.get('/wallet/accounts/{account_id}/transactions');
  }

  async balanceget(): Promise<any> {
    return httpClient.get('/api/wlt/accounts/{account_id}/balance');
  }

  async captureadjust(data: any): Promise<any> {
    return httpClient.post('/api/wlt/intents/{intent_id}/capture-adjust', data);
  }

  async codcaptainslimits(): Promise<any> {
    return httpClient.get('/wallet/cod/captains/{captain_id}/limits');
  }

  async configget(): Promise<any> {
    return httpClient.get('/wallet/admin/config');
  }

  async configpublish(data: any): Promise<any> {
    return httpClient.post('/wallet/admin/config/publish', data);
  }

  async configrollback(data: any): Promise<any> {
    return httpClient.post('/wallet/admin/config/rollback', data);
  }

  async configupdate(data: any): Promise<any> {
    return httpClient.patch('/wallet/admin/config', data);
  }

  async exportsstatements(data: any): Promise<any> {
    return httpClient.post('/wallet/exports/statements', data);
  }

  async holdscreate(data: any): Promise<any> {
    return httpClient.post('/wallet/holds', data);
  }

  async holdsrelease(data: any): Promise<any> {
    return httpClient.post('/wallet/holds/{hold_id}/release', data);
  }

  async intentsconfirm(data: any): Promise<any> {
    return httpClient.post('/api/wlt/intents/{intent_id}/confirm', data);
  }

  async intentscreate(data: any): Promise<any> {
    return httpClient.post('/api/wlt/intents', data);
  }

  async intentsget(): Promise<any> {
    return httpClient.get('/api/wlt/intents/{intent_id}');
  }

}