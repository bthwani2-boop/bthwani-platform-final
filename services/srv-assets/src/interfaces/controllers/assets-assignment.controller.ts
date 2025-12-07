import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AssignmentService } from '../../application/services/assignment.service';
import { AssetAssignmentEntity } from '../../infrastructure/entities/asset-assignment.entity';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-FIN', 'DASH-HR')
@Controller('assets/assignments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class AssetsAssignmentController {
  constructor(private readonly assignmentService: AssignmentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin', 'hr')
  @ApiOperation({ summary: 'Assign asset', operationId: 'assets_assign_asset' })
  @ApiResponse({ status: 201, description: 'Asset assigned successfully', type: AssetAssignmentEntity })
  async assignAsset(
    @Body()
    body: {
      asset_id: string;
      employee_id?: string;
      department?: string;
      assigned_from: string;
      assigned_to?: string;
      notes?: string;
    },
  ): Promise<AssetAssignmentEntity> {
    return this.assignmentService.assignAsset({
      asset_id: body.asset_id,
      employee_id: body.employee_id,
      department: body.department,
      assigned_from: new Date(body.assigned_from),
      assigned_to: body.assigned_to ? new Date(body.assigned_to) : undefined,
      notes: body.notes,
    });
  }

  @Get()
  @Roles('admin', 'hr')
  @ApiOperation({ summary: 'List assignments', operationId: 'assets_list_assignments' })
  @ApiResponse({ status: 200, description: 'Assignments list', type: [AssetAssignmentEntity] })
  async listAssignments(
    @Query('asset_id') assetId?: string,
    @Query('employee_id') employeeId?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: number,
    @Query('cursor') cursor?: string,
  ): Promise<AssetAssignmentEntity[]> {
    return this.assignmentService.listAssignments({
      asset_id: assetId,
      employee_id: employeeId,
      status: status as any,
      limit,
      cursor,
    });
  }

  @Get(':id')
  @Roles('admin', 'hr')
  @ApiOperation({ summary: 'Get assignment by ID', operationId: 'assets_get_assignment' })
  @ApiResponse({ status: 200, description: 'Assignment found', type: AssetAssignmentEntity })
  async getAssignment(@Param('id') id: string): Promise<AssetAssignmentEntity> {
    return this.assignmentService.getAssignment(id);
  }

  @Patch(':id')
  @Roles('admin', 'hr')
  @UseGuards(IdempotencyGuard)
  @ApiOperation({ summary: 'Update assignment', operationId: 'assets_update_assignment' })
  @ApiResponse({ status: 200, description: 'Assignment updated', type: AssetAssignmentEntity })
  async updateAssignment(
    @Param('id') id: string,
    @Body() body: { assigned_to?: string; status?: string; notes?: string },
  ): Promise<AssetAssignmentEntity> {
    return this.assignmentService.updateAssignment(id, {
      assigned_to: body.assigned_to ? new Date(body.assigned_to) : undefined,
      status: body.status as any,
      notes: body.notes,
    });
  }

  @Delete(':id/return')
  @Roles('admin', 'hr')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Return asset (unassign)', operationId: 'assets_return_asset' })
  @ApiResponse({ status: 200, description: 'Asset returned', type: AssetAssignmentEntity })
  async returnAsset(
    @Param('id') id: string,
    @Body() body: { return_date: string; notes?: string },
  ): Promise<AssetAssignmentEntity> {
    return this.assignmentService.unassignAsset(id, new Date(body.return_date), body.notes);
  }

  @Get('assets/:asset_id/history')
  @Roles('admin', 'hr')
  @ApiOperation({ summary: 'Get assignment history for asset', operationId: 'assets_get_assignment_history' })
  @ApiResponse({ status: 200, description: 'Assignment history', type: [AssetAssignmentEntity] })
  async getAssignmentHistory(@Param('asset_id') assetId: string): Promise<AssetAssignmentEntity[]> {
    return this.assignmentService.getAssignmentHistory(assetId);
  }
}
