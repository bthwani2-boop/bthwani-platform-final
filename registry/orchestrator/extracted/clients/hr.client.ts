// Auto-generated API client for HR
import { httpClient } from '@bthwani/http-core';

export class HRClient {
  async applicationstatus(): Promise<any> {
    return httpClient.get('/api/hr/applications/{application_id}');
  }

  async approveleaverequest(): Promise<any> {
    return httpClient.post('/api/hr/leaves/request/{id}/approve');
  }

  async approvepayroll(): Promise<any> {
    return httpClient.post('/api/hr/payroll/{id}/approve');
  }

  async attendanceadjust(data: any): Promise<any> {
    return httpClient.post('/api/hr/attendance/{employee_id}/adjust', data);
  }

  async attendancecheckin(data: any): Promise<any> {
    return httpClient.post('/api/hr/attendance/checkin', data);
  }

  async attendancecheckout(data: any): Promise<any> {
    return httpClient.post('/api/hr/attendance/checkout', data);
  }

  async attendanceget(): Promise<any> {
    return httpClient.get('/api/hr/attendance/{employee_id}');
  }

  async attendancerangeget(): Promise<any> {
    return httpClient.get('/api/hr/attendance');
  }

  async benefitupdate(data: any): Promise<any> {
    return httpClient.patch('/api/hr/benefits/{benefit_id}', data);
  }

  async benefitslist(): Promise<any> {
    return httpClient.get('/api/hr/benefits');
  }

  async calculatepayroll(data: any): Promise<any> {
    return httpClient.post('/api/hr/payroll/calculate', data);
  }

  async contractcreate(data: any): Promise<any> {
    return httpClient.post('/api/hr/contracts', data);
  }

  async contractupdate(data: any): Promise<any> {
    return httpClient.patch('/api/hr/contracts/{contract_id}', data);
  }

  async contractslist(): Promise<any> {
    return httpClient.get('/api/hr/contracts');
  }

  async createemployee(data: any): Promise<any> {
    return httpClient.post('/api/hr/employees', data);
  }

  async createleaverequest(data: any): Promise<any> {
    return httpClient.post('/api/hr/leaves/request', data);
  }

  async employeecreate(data: any): Promise<any> {
    return httpClient.post('/api/dsh/hr/employees', data);
  }

  async employeedeactivate(data: any): Promise<any> {
    return httpClient.post('/api/dsh/hr/employees/{employee_id}/deactivate', data);
  }

  async employeeget(): Promise<any> {
    return httpClient.get('/api/dsh/hr/employees/{employee_id}');
  }

  async employeeupdate(data: any): Promise<any> {
    return httpClient.patch('/api/dsh/hr/employees/{employee_id}', data);
  }

}