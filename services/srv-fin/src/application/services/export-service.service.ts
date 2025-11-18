import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PayrollItemEntity } from '../../../srv-hr/src/infrastructure/entities/payroll-item.entity';
import { PayrollRunEntity } from '../../../srv-hr/src/infrastructure/entities/payroll-run.entity';
import { EmployeeEntity } from '../../../srv-hr/src/infrastructure/entities/employee.entity';
import { PartyEntity } from '../../infrastructure/entities/party.entity';
import { HR_CONFIG } from '../../../srv-hr/src/config';

export enum ExportType {
  PAYROLL = 'payroll',
  SETTLEMENT = 'settlement',
  BANK_TRANSFER = 'bank_transfer',
}

export interface ExportPayrollInput {
  payrollRunId: string;
  privacyLevel?: 'masked' | 'full';
}

export interface ExportSettlementInput {
  settlementBatchId: string;
  partyIds?: string[];
}

@Injectable()
export class ExportService {
  constructor(
    @InjectRepository(PayrollRunEntity)
    private readonly payrollRunRepo: EntityRepository<PayrollRunEntity>,
    @InjectRepository(PayrollItemEntity)
    private readonly payrollItemRepo: EntityRepository<PayrollItemEntity>,
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: EntityRepository<EmployeeEntity>,
    @InjectRepository(PartyEntity)
    private readonly partyRepo: EntityRepository<PartyEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  /**
   * Export payroll to Excel format (CSV as fallback)
   * Note: No direct bank transfer - export only for external processing
   */
  async exportPayroll(
    input: ExportPayrollInput,
  ): Promise<{ filename: string; data: string; format: 'csv' | 'excel' }> {
    const payrollRun = await this.payrollRunRepo.findOne(
      { id: input.payrollRunId },
      { populate: ['items'] },
    );

    if (!payrollRun) {
      throw new BadRequestException(
        `Payroll run not found: ${input.payrollRunId}`,
      );
    }

    if (payrollRun.status !== 'locked' && payrollRun.status !== 'approved') {
      throw new BadRequestException(
        `Payroll run must be approved or locked before export: ${payrollRun.status}`,
      );
    }

    const privacyLevel =
      input.privacyLevel || HR_CONFIG.PAYROLL_EXPORT_PRIVACY_LEVEL;

    const items = await this.payrollItemRepo.findByPayrollRunId(
      payrollRun.id,
    );

    // Build CSV/Excel data
    const headers = [
      'Employee Code',
      'Employee Name',
      'Gross Salary',
      'Allowances',
      'Overtime',
      'Deductions',
      'Net Pay',
      'Bank Name',
      'Account Number',
      'IBAN',
    ];

    const rows: string[][] = [headers];

    for (const item of items) {
      const employee = await this.employeeRepo.findOne({
        id: item.employee_id,
      });

      if (!employee) continue;

      const bankDetails = item.bank_transfer_details || {};

      let employeeName = employee.full_name;
      let accountNumber = bankDetails.account_number || '';
      let iban = bankDetails.iban || '';

      // Apply privacy masking if needed
      if (privacyLevel === 'masked') {
        employeeName = this.maskName(employeeName);
        accountNumber = this.maskAccountNumber(accountNumber);
        iban = this.maskIBAN(iban);
      }

      rows.push([
        employee.emp_code,
        employeeName,
        String(item.gross_salary),
        String(item.allowances_total),
        String(item.overtime_amount),
        String(item.deductions_total),
        String(item.net_pay),
        bankDetails.bank_name || '',
        accountNumber,
        iban,
      ]);
    }

    // Convert to CSV format
    const csvData = rows.map((row) => row.join(',')).join('\n');

    const filename = `payroll_${payrollRun.cycle}_${new Date().toISOString().split('T')[0]}.csv`;

    return {
      filename,
      data: csvData,
      format: 'csv', // Can be upgraded to Excel format if exceljs is added
    };
  }

  /**
   * Export settlement batch to Excel format
   */
  async exportSettlement(
    input: ExportSettlementInput,
  ): Promise<{ filename: string; data: string; format: 'csv' | 'excel' }> {
    // This would integrate with WLT settlement batches
    // For now, return placeholder
    const headers = [
      'Party Name',
      'Party Type',
      'Total Amount',
      'Bank Name',
      'Account Number',
      'IBAN',
    ];

    const rows: string[][] = [headers];

    // TODO: Fetch settlement data from WLT service
    // For now, return empty structure

    const csvData = rows.map((row) => row.join(',')).join('\n');

    const filename = `settlement_${input.settlementBatchId}_${new Date().toISOString().split('T')[0]}.csv`;

    return {
      filename,
      data: csvData,
      format: 'csv',
    };
  }

  private maskName(name: string): string {
    if (name.length <= 2) return '**';
    return name.substring(0, 1) + '*'.repeat(name.length - 2) + name.substring(name.length - 1);
  }

  private maskAccountNumber(account: string): string {
    if (account.length <= 4) return '****';
    return '****' + account.substring(account.length - 4);
  }

  private maskIBAN(iban: string): string {
    if (iban.length <= 4) return '****';
    return iban.substring(0, 2) + '**' + iban.substring(iban.length - 2);
  }
}

