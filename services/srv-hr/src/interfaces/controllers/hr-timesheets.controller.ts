import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { TimesheetEntity, TimesheetStatus } from '../../infrastructure/entities/timesheet.entity';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { ApproveTimesheetDto } from '../dto/approve-timesheet.dto';
import { CursorPaginationDto } from '../dto/common/pagination.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-HR')
@Controller('api/hr/timesheets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrTimesheetsController {
  constructor(
    @InjectRepository(TimesheetEntity)
    private readonly timesheetRepo: EntityRepository<TimesheetEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'List timesheets', operationId: 'hr_timesheets_list' })
  @ApiResponse({ status: 200, description: 'Timesheets list' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listTimesheets(@Query() query: CursorPaginationDto): Promise<{
    items: TimesheetEntity[];
    nextCursor?: string;
  }> {
    const limit = query.limit || 20;
    const cursor = query.cursor;

    const where: Record<string, unknown> = {};
    if (cursor) {
      where.id = { $gt: cursor };
    }

    const timesheets = await this.timesheetRepo.find(where, {
      limit: limit + 1,
      orderBy: { id: 'ASC' },
    });

    const hasMore = timesheets.length > limit;
    const items = hasMore ? timesheets.slice(0, limit) : timesheets;
    const nextCursor = hasMore ? items[items.length - 1].id : undefined;

    return {
      items,
      nextCursor,
    };
  }

  @Post(':timesheet_id/approve')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Approve timesheet', operationId: 'hr_timesheet_approve' })
  @ApiResponse({ status: 200, description: 'Timesheet approved successfully', type: TimesheetEntity })
  @ApiResponse({ status: 404, description: 'Timesheet not found' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async approveTimesheet(
    @Param('timesheet_id') timesheetId: string,
    @Body() dto: ApproveTimesheetDto,
    // @CurrentUser() user: JwtPayload,
  ): Promise<TimesheetEntity> {
    const timesheet = await this.timesheetRepo.findOne({ id: timesheetId });
    if (!timesheet) {
      throw new NotFoundException('Timesheet not found');
    }

    if (timesheet.status !== TimesheetStatus.SUBMITTED) {
      throw new NotFoundException(`Timesheet is not submitted: ${timesheet.status}`);
    }

    const userId = 'system'; // TODO: Get from JWT

    timesheet.status = TimesheetStatus.APPROVED;
    timesheet.approved_by = userId;
    timesheet.approved_at = new Date();
    if (dto.notes) {
      timesheet.notes = dto.notes;
    }

    await this.em.flush();

    return timesheet;
  }
}

