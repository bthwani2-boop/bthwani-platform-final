import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { ShiftEntity } from '../../infrastructure/entities/shift.entity';
import { ShiftAssignmentEntity } from '../../infrastructure/entities/shift-assignment.entity';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { AssignShiftDto } from '../dto/assign-shift.dto';
import { CursorPaginationDto } from '../dto/common/pagination.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';
import { EmployeeEntity } from '../../infrastructure/entities/employee.entity';

@ApiTags('DASH-HR')
@Controller('api/hr/shifts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class HrShiftsController {
  constructor(
    @InjectRepository(ShiftEntity)
    private readonly shiftRepo: EntityRepository<ShiftEntity>,
    @InjectRepository(ShiftAssignmentEntity)
    private readonly assignmentRepo: EntityRepository<ShiftAssignmentEntity>,
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: EntityRepository<EmployeeEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'List shifts', operationId: 'hr_shifts_list' })
  @ApiResponse({ status: 200, description: 'Shifts list' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listShifts(@Query() query: CursorPaginationDto): Promise<{
    items: ShiftEntity[];
    nextCursor?: string;
  }> {
    const limit = query.limit || 20;
    const cursor = query.cursor;

    const where: Record<string, unknown> = {};
    if (cursor) {
      where.id = { $gt: cursor };
    }

    const shifts = await this.shiftRepo.find(where, {
      limit: limit + 1,
      orderBy: { id: 'ASC' },
    });

    const hasMore = shifts.length > limit;
    const items = hasMore ? shifts.slice(0, limit) : shifts;
    const nextCursor = hasMore ? items[items.length - 1].id : undefined;

    return {
      items,
      nextCursor,
    };
  }

  @Post(':shift_id/assign')
  @HttpCode(HttpStatus.OK)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Assign shift', operationId: 'hr_shift_assign' })
  @ApiResponse({ status: 200, description: 'Shift assigned successfully' })
  @ApiResponse({ status: 404, description: 'Shift or employee not found' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async assignShift(
    @Param('shift_id') shiftId: string,
    @Body() dto: AssignShiftDto,
  ): Promise<ShiftAssignmentEntity> {
    const shift = await this.shiftRepo.findOne({ id: shiftId });
    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    const employee = await this.employeeRepo.findOne({ id: dto.employee_id });
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Check if assignment already exists
    const existing = await this.assignmentRepo.findOne({
      shift_id: shiftId,
      employee_id: dto.employee_id,
      date: new Date(dto.date),
    });

    if (existing) {
      return existing;
    }

    const assignment = new ShiftAssignmentEntity();
    assignment.shift_id = shiftId;
    assignment.employee_id = dto.employee_id;
    assignment.date = new Date(dto.date);

    this.em.persist(assignment);
    await this.em.flush();

    return assignment;
  }
}

