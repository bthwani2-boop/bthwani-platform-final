import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PayrollRunEntity } from '../../infrastructure/entities/payroll-run.entity';
import { PayrollItemEntity } from '../../infrastructure/entities/payroll-item.entity';
import { EmployeeEntity } from '../../infrastructure/entities/employee.entity';
import { EmploymentContractEntity } from '../../infrastructure/entities/employment-contract.entity';
import { AttendanceRecordEntity } from '../../infrastructure/entities/attendance-record.entity';
import { PayrollRunStatus, AttendanceStatus } from '../../domain';
import { HR_CONFIG } from '../../config';
import { EmployeeRepository } from '../../infrastructure/repositories/employee.repository';
import { EmploymentContractRepository } from '../../infrastructure/repositories/employment-contract.repository';
import { AttendanceRecordRepository } from '../../infrastructure/repositories/attendance-record.repository';

export interface CalculatePayrollInput {
  cycle: string;
  periodStart: Date;
  periodEnd: Date;
  employeeIds?: string[];
  runBy: string;
}

@Injectable()
export class PayrollEngine {
  constructor(
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: EntityRepository<EmployeeEntity>,
    @InjectRepository(EmploymentContractEntity)
    private readonly contractRepo: EntityRepository<EmploymentContractEntity>,
    @InjectRepository(AttendanceRecordEntity)
    private readonly attendanceRepo: EntityRepository<AttendanceRecordEntity>,
    @InjectRepository(PayrollRunEntity)
    private readonly payrollRunRepo: EntityRepository<PayrollRunEntity>,
    @InjectRepository(PayrollItemEntity)
    private readonly payrollItemRepo: EntityRepository<PayrollItemEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  /**
   * Calculate payroll for a period
   */
  async calculatePayroll(input: CalculatePayrollInput): Promise<PayrollRunEntity> {
    // Check if cycle already exists
    const existing = await this.payrollRunRepo.findByCycle(input.cycle);
    if (existing) {
      throw new BadRequestException(`Payroll run for cycle ${input.cycle} already exists`);
    }

    // Get employees
    let employees: EmployeeEntity[];
    if (input.employeeIds && input.employeeIds.length > 0) {
      employees = await Promise.all(
        input.employeeIds.map((id) => this.employeeRepo.findOne({ id })),
      );
      employees = employees.filter((e) => e !== null) as EmployeeEntity[];
    } else {
      employees = await this.employeeRepo.find({ status: 'active' });
    }

    // Create payroll run
    const payrollRun = new PayrollRunEntity();
    payrollRun.cycle = input.cycle;
    payrollRun.status = PayrollRunStatus.CALCULATED;
    payrollRun.run_by = input.runBy;
    this.em.persist(payrollRun);

    let totalGross = 0;
    let totalNet = 0;
    let totalDeductions = 0;

    // Calculate for each employee
    for (const employee of employees) {
      const contract = await this.contractRepo.findByEmployeeId(employee.id);
      if (!contract || !contract.is_active) {
        continue;
      }

      // Get attendance records for period
      const attendanceRecords = await this.attendanceRepo.findByEmployeeAndDateRange(
        employee.id,
        input.periodStart,
        input.periodEnd,
      );

      // Calculate work days and hours
      const workDays = attendanceRecords.filter(
        (r) => r.status === AttendanceStatus.PRESENT,
      ).length;

      const totalWorkHours = attendanceRecords.reduce((sum, r) => sum + (r.work_hours || 0), 0);

      // Calculate late minutes
      const totalLateMinutes = attendanceRecords.reduce((sum, r) => sum + (r.late_minutes || 0), 0);

      // Calculate base salary (prorated if needed)
      const daysInPeriod = Math.ceil(
        (input.periodEnd.getTime() - input.periodStart.getTime()) / (1000 * 60 * 60 * 24),
      );
      const baseSalary = contract.base_salary;
      const proratedSalary = (baseSalary / daysInPeriod) * workDays;

      // Calculate allowances
      const allowances = contract.allowances || {};
      const allowancesTotal = Object.values(allowances).reduce((sum, val) => sum + (val || 0), 0);

      // Calculate overtime (if applicable)
      const standardHours = workDays * HR_CONFIG.ATTENDANCE_WORK_HOURS_PER_DAY;
      const overtimeHours = Math.max(0, totalWorkHours - standardHours);
      const hourlyRate = baseSalary / (daysInPeriod * HR_CONFIG.ATTENDANCE_WORK_HOURS_PER_DAY);
      const overtimeAmount = overtimeHours * hourlyRate * 1.5; // 1.5x for overtime

      // Calculate deductions
      const lateDeduction = (totalLateMinutes / 60) * (hourlyRate * 0.5); // 0.5 hour rate for late
      const absentDays = daysInPeriod - workDays;
      const absentDeduction = (baseSalary / daysInPeriod) * absentDays;
      const deductionsTotal = lateDeduction + absentDeduction;

      // Calculate net pay
      const grossSalary = proratedSalary + allowancesTotal + overtimeAmount;
      const netPay = grossSalary - deductionsTotal;

      // Create payroll item
      const item = new PayrollItemEntity();
      item.payroll_run = payrollRun;
      item.employee = employee;
      item.gross_salary = Math.round(grossSalary);
      item.allowances_total = Math.round(allowancesTotal);
      item.overtime_amount = Math.round(overtimeAmount);
      item.deductions_total = Math.round(deductionsTotal);
      item.net_pay = Math.round(netPay);
      item.bank_transfer_details = contract.bank_details;

      this.em.persist(item);

      totalGross += item.gross_salary;
      totalNet += item.net_pay;
      totalDeductions += item.deductions_total;
    }

    payrollRun.total_gross = totalGross;
    payrollRun.total_net = totalNet;
    payrollRun.total_deductions = totalDeductions;

    await this.em.flush();

    return payrollRun;
  }

  /**
   * Approve payroll run
   */
  async approvePayrollRun(payrollRunId: string, approvedBy: string): Promise<PayrollRunEntity> {
    const payrollRun = await this.payrollRunRepo.findOne({ id: payrollRunId });
    if (!payrollRun) {
      throw new NotFoundException(`Payroll run not found: ${payrollRunId}`);
    }

    if (payrollRun.status !== PayrollRunStatus.CALCULATED) {
      throw new BadRequestException(
        `Payroll run is not in calculated status: ${payrollRun.status}`,
      );
    }

    payrollRun.status = PayrollRunStatus.APPROVED;
    payrollRun.approved_by = approvedBy;

    await this.em.flush();

    return payrollRun;
  }

  /**
   * Build payroll draft for a period
   */
  async buildPayroll(input: CalculatePayrollInput): Promise<PayrollRunEntity> {
    // Check if cycle already exists
    const existing = await this.payrollRunRepo.findByCycle(input.cycle);
    if (existing) {
      throw new BadRequestException(`Payroll run for cycle ${input.cycle} already exists`);
    }

    // Create draft payroll run
    const payrollRun = new PayrollRunEntity();
    payrollRun.cycle = input.cycle;
    payrollRun.status = PayrollRunStatus.DRAFT;
    payrollRun.run_by = input.runBy;
    this.em.persist(payrollRun);
    await this.em.flush();

    return payrollRun;
  }

  /**
   * List payroll runs
   */
  async listPayrollRuns(
    where: Record<string, unknown>,
    limit: number,
  ): Promise<{
    items: PayrollRunEntity[];
    nextCursor?: string;
  }> {
    const runs = await this.payrollRunRepo.find(where, {
      limit: limit + 1,
      orderBy: { id: 'ASC' },
    });

    const hasMore = runs.length > limit;
    const items = hasMore ? runs.slice(0, limit) : runs;
    const nextCursor = hasMore ? items[items.length - 1].id : undefined;

    return {
      items,
      nextCursor,
    };
  }

  /**
   * Export payroll
   */
  async exportPayroll(
    runId: string,
    format: string,
    exportedBy: string,
  ): Promise<{
    id: string;
    format: string;
    url: string;
    expires_at: string;
  }> {
    const payrollRun = await this.payrollRunRepo.findOne({ id: runId });
    if (!payrollRun) {
      throw new NotFoundException(`Payroll run not found: ${runId}`);
    }

    // Generate export URL (placeholder - should integrate with storage service)
    const exportId = `export-${runId}-${Date.now()}`;
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours expiry

    return {
      id: exportId,
      format,
      url: `https://exports.bthwani.com/hr/payroll/${exportId}.${format}`,
      expires_at: expiresAt.toISOString(),
    };
  }

  /**
   * Queue bank payouts batch
   */
  async queuePayouts(
    runId: string,
    bankAccountId: string,
    queuedBy: string,
    notes?: string,
  ): Promise<{
    id: string;
    run_id: string;
    status: string;
    total_amount: number;
    item_count: number;
    created_at: string;
  }> {
    const payrollRun = await this.payrollRunRepo.findOne(
      { id: runId },
      { populate: ['items'] },
    );
    if (!payrollRun) {
      throw new NotFoundException(`Payroll run not found: ${runId}`);
    }

    if (payrollRun.status !== PayrollRunStatus.LOCKED) {
      throw new BadRequestException(
        `Payroll run must be locked before queuing payouts: ${payrollRun.status}`,
      );
    }

    const items = payrollRun.items || [];
    const totalAmount = items.reduce((sum, item) => sum + (item.net_pay || 0), 0);

    // Create payout batch (placeholder - should integrate with payment service)
    const batchId = `batch-${runId}-${Date.now()}`;

    return {
      id: batchId,
      run_id: runId,
      status: 'queued',
      total_amount: totalAmount,
      item_count: items.length,
      created_at: new Date().toISOString(),
    };
  }

  /**
   * Lock payroll run (immutable after lock)
   * Note: Integration with FIN should be called after this
   */
  async lockPayrollRun(payrollRunId: string, lockedBy: string): Promise<PayrollRunEntity> {
    const payrollRun = await this.payrollRunRepo.findOne(
      { id: payrollRunId },
      { populate: ['items'] },
    );
    if (!payrollRun) {
      throw new NotFoundException(`Payroll run not found: ${payrollRunId}`);
    }

    if (payrollRun.status !== PayrollRunStatus.APPROVED) {
      throw new BadRequestException(
        `Payroll run must be approved before locking: ${payrollRun.status}`,
      );
    }

    payrollRun.status = PayrollRunStatus.LOCKED;
    payrollRun.locked_by = lockedBy;
    payrollRun.locked_at = new Date();

    await this.em.flush();

    return payrollRun;
  }

  /**
   * Process payroll status webhook
   */
  async processPayrollStatusWebhook(input: {
    runId: string;
    status: string;
    message?: string;
    timestamp: Date;
  }): Promise<void> {
    const payrollRun = await this.payrollRunRepo.findOne({ id: input.runId });
    if (!payrollRun) {
      throw new NotFoundException(`Payroll run not found: ${input.runId}`);
    }

    // Update status based on webhook (placeholder - should handle status transitions)
    // This is a webhook handler, so we just acknowledge receipt
  }
}
