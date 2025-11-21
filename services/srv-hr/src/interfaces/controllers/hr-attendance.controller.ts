import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AttendanceService } from '../../application/services/attendance-service.service';
import { RecordAttendanceDto } from '../dto/record-attendance.dto';
import { AdjustAttendanceDto } from '../dto/adjust-attendance.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-HR')
@Controller('api/hr/attendance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrAttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('record')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Record attendance', operationId: 'hr_record_attendance' })
  @ApiResponse({ status: 201, description: 'Attendance recorded successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async recordAttendance(@Body() dto: RecordAttendanceDto) {
    // Convert date-time to time string (HH:mm format)
    const checkInDate = new Date(dto.check_in);
    const checkInTime = `${String(checkInDate.getHours()).padStart(2, '0')}:${String(checkInDate.getMinutes()).padStart(2, '0')}`;
    
    let checkOutTime: string | undefined;
    if (dto.check_out) {
      const checkOutDate = new Date(dto.check_out);
      checkOutTime = `${String(checkOutDate.getHours()).padStart(2, '0')}:${String(checkOutDate.getMinutes()).padStart(2, '0')}`;
    }

    return this.attendanceService.recordAttendance({
      employeeId: dto.employee_id,
      date: new Date(dto.date),
      checkIn: checkInTime,
      checkOut: checkOutTime,
      source: dto.source,
    });
  }

  @Post(':employee_id/adjust')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Adjust attendance record', operationId: 'hr_attendance_adjust' })
  @ApiResponse({ status: 200, description: 'Attendance adjusted successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async adjustAttendance(
    @Param('employee_id') employeeId: string,
    @Body() dto: AdjustAttendanceDto,
  ) {
    const checkInDate = new Date(dto.check_in);
    const checkInTime = `${String(checkInDate.getHours()).padStart(2, '0')}:${String(checkInDate.getMinutes()).padStart(2, '0')}`;
    
    let checkOutTime: string | undefined;
    if (dto.check_out) {
      const checkOutDate = new Date(dto.check_out);
      checkOutTime = `${String(checkOutDate.getHours()).padStart(2, '0')}:${String(checkOutDate.getMinutes()).padStart(2, '0')}`;
    }

    return this.attendanceService.adjustAttendance({
      employeeId,
      date: new Date(dto.date),
      checkIn: checkInTime,
      checkOut: checkOutTime,
      reason: dto.reason,
    });
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Get attendance range', operationId: 'hr_attendance_range_get' })
  @ApiResponse({ status: 200, description: 'Attendance range summary' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async getAttendanceRange(
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.attendanceService.getAttendanceRange(new Date(from), new Date(to));
  }

  @Get('summary/:employeeId')
  @Roles('admin')
  @ApiOperation({ summary: 'Get attendance summary', operationId: 'hr_get_attendance_summary' })
  @ApiResponse({ status: 200, description: 'Attendance summary' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async getAttendanceSummary(
    @Param('employeeId') employeeId: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.attendanceService.getAttendanceSummary(employeeId, start, end);
  }
}
