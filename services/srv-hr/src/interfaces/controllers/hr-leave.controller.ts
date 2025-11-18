import {
  Controller,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { LeaveService } from '../../application/services/leave-service.service';
import { CreateLeaveRequestDto } from '../dto/create-leave-request.dto';

@ApiTags('HR Leave')
@Controller('hr/leaves')
@ApiBearerAuth()
export class HrLeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  @Post('request')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create leave request' })
  @ApiResponse({ status: 201, description: 'Leave request created' })
  async createLeaveRequest(@Body() dto: CreateLeaveRequestDto) {
    return this.leaveService.createLeaveRequest({
      employeeId: dto.employee_id,
      type: dto.type,
      startDate: new Date(dto.start_date),
      endDate: new Date(dto.end_date),
      notes: dto.notes,
    });
  }

  @Post('request/:id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve leave request' })
  @ApiResponse({ status: 200, description: 'Leave request approved' })
  async approveLeaveRequest(
    @Param('id') id: string,
    // @CurrentUser() user: JwtPayload,
  ) {
    const userId = 'system'; // TODO: Get from JWT

    return this.leaveService.approveLeaveRequest(id, userId);
  }
}

