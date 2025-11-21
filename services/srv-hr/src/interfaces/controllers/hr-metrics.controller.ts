import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/core';
import { EmployeeEntity } from '../../infrastructure/entities/employee.entity';
import { LeaveRequestEntity } from '../../infrastructure/entities/leave-request.entity';
import { TimesheetEntity, TimesheetStatus } from '../../infrastructure/entities/timesheet.entity';
import { AttendanceRecordEntity } from '../../infrastructure/entities/attendance-record.entity';
import { EmployeeStatus, LeaveRequestStatus, AttendanceStatus } from '../../domain';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-HR')
@Controller('api/hr/metrics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrMetricsController {
  constructor(
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: EntityRepository<EmployeeEntity>,
    @InjectRepository(LeaveRequestEntity)
    private readonly leaveRepo: EntityRepository<LeaveRequestEntity>,
    @InjectRepository(TimesheetEntity)
    private readonly timesheetRepo: EntityRepository<TimesheetEntity>,
    @InjectRepository(AttendanceRecordEntity)
    private readonly attendanceRepo: EntityRepository<AttendanceRecordEntity>,
  ) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Get HR metrics', operationId: 'hr_metrics_get' })
  @ApiResponse({ status: 200, description: 'HR metrics' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async getMetrics(): Promise<{
    total_employees: number;
    active_employees: number;
    on_leave: number;
    attendance_rate: number;
    pending_leaves: number;
    pending_timesheets: number;
    period: string;
  }> {
    const employees = await this.employeeRepo.find({});
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter((e) => e.status === EmployeeStatus.ACTIVE).length;

    const pendingLeaves = await this.leaveRepo.count({
      status: LeaveRequestStatus.PENDING,
    });

    const pendingTimesheets = await this.timesheetRepo.count({
      status: TimesheetStatus.SUBMITTED,
    });

    // Calculate attendance rate for current month
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const attendanceRecords = await this.attendanceRepo.find({
      date: { $gte: monthStart, $lte: monthEnd },
    });

    const presentRecords = attendanceRecords.filter(
      (r) => r.status === AttendanceStatus.PRESENT,
    ).length;
    const attendanceRate = attendanceRecords.length > 0 ? presentRecords / attendanceRecords.length : 0;

    // Count employees on leave
    const approvedLeaves = await this.leaveRepo.find({
      status: LeaveRequestStatus.APPROVED,
      start_date: { $lte: now },
      end_date: { $gte: now },
    });
    const onLeave = new Set(approvedLeaves.map((l) => l.employee_id)).size;

    return {
      total_employees: totalEmployees,
      active_employees: activeEmployees,
      on_leave: onLeave,
      attendance_rate: Math.round(attendanceRate * 100) / 100,
      pending_leaves: pendingLeaves,
      pending_timesheets: pendingTimesheets,
      period: now.toISOString().split('T')[0],
    };
  }
}

