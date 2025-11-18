import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AttendanceService } from '../../application/services/attendance-service.service';
import { RecordAttendanceDto } from '../dto/record-attendance.dto';

@ApiTags('HR Attendance')
@Controller('hr/attendance')
@ApiBearerAuth()
export class HrAttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('record')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Record attendance' })
  @ApiResponse({ status: 201, description: 'Attendance recorded' })
  async recordAttendance(@Body() dto: RecordAttendanceDto) {
    return this.attendanceService.recordAttendance({
      employeeId: dto.employee_id,
      date: new Date(dto.date),
      checkIn: dto.check_in,
      checkOut: dto.check_out,
      source: dto.source,
      notes: dto.notes,
    });
  }

  @Get('summary/:employeeId')
  @ApiOperation({ summary: 'Get attendance summary for employee' })
  @ApiResponse({ status: 200, description: 'Attendance summary' })
  async getAttendanceSummary(
    @Param('employeeId') employeeId: string,
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
  ) {
    return this.attendanceService.getAttendanceSummary(
      employeeId,
      new Date(startDate),
      new Date(endDate),
    );
  }
}

