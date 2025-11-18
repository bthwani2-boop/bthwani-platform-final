import { Injectable } from '@nestjs/common';
import { PayrollEngine } from './payroll-engine.service';
import { PostingEngine } from '../../../srv-fin/src/application/services/posting-engine.service';
import { JournalEntrySource } from '../../../srv-fin/src/domain';
import { PayrollRunStatus } from '../../domain';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/core';
import { PayrollRunEntity } from '../../infrastructure/entities/payroll-run.entity';

/**
 * Integration service to post payroll to FIN journal entries
 * Called when payroll is locked
 */
@Injectable()
export class PayrollFinIntegrationService {
  constructor(
    private readonly payrollEngine: PayrollEngine,
    @Inject(forwardRef(() => PostingEngine))
    private readonly postingEngine: PostingEngine,
    @InjectRepository(PayrollRunEntity)
    private readonly payrollRunRepo: EntityRepository<PayrollRunEntity>,
  ) {}

  /**
   * Post payroll run to FIN journal entries
   * This is called automatically when payroll is locked
   */
  async postPayrollToLedger(
    payrollRunId: string,
    postedBy: string,
  ): Promise<void> {
    // Get payroll run with items
    const payrollRun = await this.payrollRunRepo.findOne(
      { id: payrollRunId },
      { populate: ['items'] },
    );

    if (!payrollRun) {
      throw new Error(`Payroll run not found: ${payrollRunId}`);
    }

    if (payrollRun.status !== PayrollRunStatus.LOCKED) {
      throw new Error(
        `Payroll run must be locked before posting: ${payrollRun.status}`,
      );
    }

    // TODO: Get ledger account IDs from config or entity
    // For now, using placeholder account codes
    const salaryExpenseAccountId = 'SALARY_EXPENSE_ACCOUNT_ID'; // TODO: Get from COA
    const employeePayableAccountId = 'EMPLOYEE_PAYABLE_ACCOUNT_ID'; // TODO: Get from COA

    // Create journal entry for payroll
    await this.postingEngine.createJournalEntry({
      date: new Date(),
      source: JournalEntrySource.PAYROLL,
      source_ref: payrollRun.cycle,
      description: `Payroll for cycle ${payrollRun.cycle}`,
      lines: [
        {
          ledger_account_id: salaryExpenseAccountId,
          debit: payrollRun.total_gross,
          credit: 0,
          description: `Salary expense for ${payrollRun.cycle}`,
        },
        {
          ledger_account_id: employeePayableAccountId,
          debit: 0,
          credit: payrollRun.total_net,
          description: `Employee payables for ${payrollRun.cycle}`,
        },
        // Deductions go to separate accounts (tax, insurance, etc.)
        // This is simplified - in production, you'd have separate lines for each deduction type
      ],
      created_by: postedBy,
    });
  }
}

