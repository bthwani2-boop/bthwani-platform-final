import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { AttendanceRecordEntity } from '../../infrastructure/entities/attendance-record.entity';
import { EmployeeEntity } from '../../infrastructure/entities/employee.entity';
import { AttendanceStatus, AttendanceSource } from '../../domain';
import { HR_CONFIG } from '../../config';

export interface RecordAttendanceInput {
  employeeId: string;
  date: Date;
  checkIn?: string;
  checkOut?: string;
  source?: AttendanceSource;
  notes?: string;
}

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(AttendanceRecordEntity)
    private readonly attendanceRepo: EntityRepository<AttendanceRecordEntity>,
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: EntityRepository<EmployeeEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  /**
   * Record attendance for an employee
   */
  async recordAttendance(input: RecordAttendanceInput): Promise<AttendanceRecordEntity> {
    // Check if record already exists
    const existing = await this.attendanceRepo.findByEmployeeAndDate(input.employeeId, input.date);

    if (existing) {
      // Update existing record
      if (input.checkIn) existing.check_in = input.checkIn;
      if (input.checkOut) existing.check_out = input.checkOut;
      if (input.notes) existing.notes = input.notes;

      // Recalculate
      await this.calculateAttendanceMetrics(existing);

      await this.em.flush();
      return existing;
    }

    // Create new record
    const record = new AttendanceRecordEntity();
    record.employee_id = input.employeeId;
    record.date = input.date;
    record.check_in = input.checkIn;
    record.check_out = input.checkOut;
    record.source = input.source || AttendanceSource.MANUAL;
    record.notes = input.notes;

    await this.calculateAttendanceMetrics(record);

    this.em.persist(record);
    await this.em.flush();

    return record;
  }

  /**
   * Calculate attendance metrics (work hours, late minutes, status)
   */
  private async calculateAttendanceMetrics(record: AttendanceRecordEntity): Promise<void> {
    if (!record.check_in || !record.check_out) {
      record.status = AttendanceStatus.ABSENT;
      record.work_hours = 0;
      record.late_minutes = 0;
      return;
    }

    // Parse time strings (HH:mm format)
    const [checkInHour, checkInMin] = record.check_in.split(':').map(Number);
    const [checkOutHour, checkOutMin] = record.check_out.split(':').map(Number);

    const checkInMinutes = checkInHour * 60 + checkInMin;
    const checkOutMinutes = checkOutHour * 60 + checkOutMin;

    // Calculate work hours
    const workMinutes = checkOutMinutes - checkInMinutes;
    record.work_hours = Math.round((workMinutes / 60) * 100) / 100;

    // Check if late (assuming 9:00 AM is standard start time)
    const standardStartMinutes = 9 * 60; // 9:00 AM
    if (checkInMinutes > standardStartMinutes) {
      record.late_minutes = checkInMinutes - standardStartMinutes;
      record.status = AttendanceStatus.LATE;
    } else {
      record.late_minutes = 0;
      record.status = AttendanceStatus.PRESENT;
    }

    // Check if work hours meet minimum requirement
    const minWorkHours = HR_CONFIG.ATTENDANCE_WORK_HOURS_PER_DAY;
    if (record.work_hours < minWorkHours) {
      record.status = AttendanceStatus.ABSENT;
    }
  }

  /**
   * Adjust attendance record with audit trail
   */
  async adjustAttendance(input: {
    employeeId: string;
    date: Date;
    checkIn: string;
    checkOut?: string;
    reason?: string;
  }): Promise<AttendanceRecordEntity> {
    const existing = await this.attendanceRepo.findByEmployeeAndDate(input.employeeId, input.date);
    
    if (!existing) {
      throw new BadRequestException('Attendance record not found');
    }

    // Update with audit trail
    existing.check_in = input.checkIn;
    if (input.checkOut) {
      existing.check_out = input.checkOut;
    }
    if (input.reason) {
      existing.notes = input.reason;
    }

    await this.calculateAttendanceMetrics(existing);
    await this.em.flush();

    return existing;
  }

  /**
   * Get attendance range summary
   */
  async getAttendanceRange(
    from: Date,
    to: Date,
  ): Promise<{
    from: string;
    to: string;
    total_records: number;
    total_hours: number;
    records: AttendanceRecordEntity[];
  }> {
    const records = await this.attendanceRepo.findByDateRange(from, to);
    const totalHours = records.reduce((sum, r) => sum + (r.work_hours || 0), 0);

    return {
      from: from.toISOString().split('T')[0],
      to: to.toISOString().split('T')[0],
      total_records: records.length,
      total_hours: totalHours,
      records,
    };
  }

  /**
   * Get attendance summary for an employee in a period
   */
  async getAttendanceSummary(
    employeeId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<{
    employee_id: string;
    period_start: string;
    period_end: string;
    total_hours: number;
    total_days: number;
    records: AttendanceRecordEntity[];
  }> {
    // Use default period if not provided (current month)
    const periodStart = startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const periodEnd = endDate || new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);

    const records = await this.attendanceRepo.findByEmployeeAndDateRange(
      employeeId,
      periodStart,
      periodEnd,
    );

    const totalDays = records.length;
    const totalHours = records.reduce((sum, r) => sum + (r.work_hours || 0), 0);

    return {
      employee_id: employeeId,
      period_start: periodStart.toISOString().split('T')[0],
      period_end: periodEnd.toISOString().split('T')[0],
      total_hours: totalHours,
      total_days: totalDays,
      records,
    };
  }
}
