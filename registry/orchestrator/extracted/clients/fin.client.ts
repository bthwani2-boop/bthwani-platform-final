// Auto-generated API client for FIN
import { httpClient } from '@bthwani/http-core';

export class FINClient {
  async budgetmonitor(): Promise<any> {
    return httpClient.get('/api/finance/budgets/user');
  }

  async budgetupdate(data: any): Promise<any> {
    return httpClient.patch('/api/finance/budgets/user', data);
  }

  async codcontrolsupdate(data: any): Promise<any> {
    return httpClient.patch('/fin/cod/controls', data);
  }

  async createjournalentry(data: any): Promise<any> {
    return httpClient.post('/fin/journal', data);
  }

  async createledgeraccount(data: any): Promise<any> {
    return httpClient.post('/fin/ledger/accounts', data);
  }

  async createparty(data: any): Promise<any> {
    return httpClient.post('/fin/parties', data);
  }

  async exportcreate(data: any): Promise<any> {
    return httpClient.post('/fin/exports', data);
  }

  async exportget(): Promise<any> {
    return httpClient.get('/fin/exports/{id}');
  }

  async exportpayroll(data: any): Promise<any> {
    return httpClient.post('/fin/export/payroll', data);
  }

  async exportsettlement(data: any): Promise<any> {
    return httpClient.post('/fin/export/settlement', data);
  }

  async getchartofaccountstree(): Promise<any> {
    return httpClient.get('/fin/ledger/accounts/tree');
  }

  async getjournalentry(): Promise<any> {
    return httpClient.get('/fin/journal/{id}');
  }

  async getledgeraccount(): Promise<any> {
    return httpClient.get('/fin/ledger/accounts/{id}');
  }

  async getparty(): Promise<any> {
    return httpClient.get('/fin/parties/{id}');
  }

  async journalpost(data: any): Promise<any> {
    return httpClient.post('/fin/ledger/journal', data);
  }

  async ledgerentrieslist(): Promise<any> {
    return httpClient.get('/fin/ledger/entries');
  }

  async listledgeraccounts(): Promise<any> {
    return httpClient.get('/fin/ledger/accounts');
  }

  async listparties(): Promise<any> {
    return httpClient.get('/fin/parties');
  }

  async paymentcancel(data: any): Promise<any> {
    return httpClient.post('/api/finance/payments/{payment_id}/cancel', data);
  }

  async paymentget(): Promise<any> {
    return httpClient.get('/api/finance/payments/{payment_id}');
  }

}