import { Controller, Post, Get, Body, Param, Query, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { LeaveService } from '../../application/services/leave-service.service';
import { CreateLeaveRequestDto } from '../dto/create-leave-request.dto';
import { RejectLeaveDto } from '../dto/reject-leave.dto';
import { CursorPaginationDto } from '../dto/common/pagination.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-HR')
@Controller('api/hr/leaves')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrLeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'List leave requests', operationId: 'hr_leaves_list' })
  @ApiResponse({ status: 200, description: 'Leave requests list' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listLeaves(@Query() query: CursorPaginationDto) {
    const limit = query.limit || 20;
    const cursor = query.cursor;

    const where: Record<string, unknown> = {};
    if (cursor) {
      where.id = { $gt: cursor };
    }

    return this.leaveService.listLeaves(where, limit);
  }

  @Post('request')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Create leave request', operationId: 'hr_create_leave_request' })
  @ApiResponse({ status: 201, description: 'Leave request created successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async createLeaveRequest(@Body() dto: CreateLeaveRequestDto) {
    return this.leaveService.createLeaveRequest({
      employeeId: dto.employee_id,
      type: dto.leave_type,
      startDate: new Date(dto.start_date),
      endDate: new Date(dto.end_date),
      notes: dto.reason, // Map reason to notes for entity compatibility
    });
  }

  @Post('request/:id/approve')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Approve leave request', operationId: 'hr_approve_leave_request' })
  @ApiResponse({ status: 200, description: 'Leave request approved successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async approveLeaveRequest(
    @Param('id') id: string,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    return this.leaveService.approveLeaveRequest(id, userId);
  }

  @Post(':leave_id/reject')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Reject leave request', operationId: 'hr_leave_reject' })
  @ApiResponse({ status: 200, description: 'Leave request rejected successfully' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async rejectLeaveRequest(
    @Param('leave_id') leaveId: string,
    @Body() dto: RejectLeaveDto,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    return this.leaveService.rejectLeaveRequest(leaveId, userId, dto.notes);
  }
}
