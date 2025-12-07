import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuditService } from '../../application/services/audit.service';
import { AuditLogEntity } from '../../infrastructure/entities/audit-log.entity';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-SSOT', 'DASH-ADMIN')
@Controller('api/control-plane/audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  @Roles('admin', 'ops')
  @ApiOperation({ summary: 'Query audit logs', operationId: 'controlplane_query_audit_logs' })
  @ApiResponse({ status: 200, description: 'Audit logs', type: [AuditLogEntity] })
  async queryAuditLogs(
    @Query('entityType') entityType?: string,
    @Query('entityId') entityId?: string,
    @Query('userId') userId?: string,
    @Query('changeType') changeType?: string,
    @Query('approvalStatus') approvalStatus?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit') limit?: number,
    @Query('cursor') cursor?: string,
  ): Promise<AuditLogEntity[]> {
    return this.auditService.queryAuditLogs({
      entityType,
      entityId,
      userId,
      changeType: changeType as any,
      approvalStatus: approvalStatus as any,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      limit,
      cursor,
    });
  }

  @Get('logs/:entityType/:entityId')
  @Roles('admin', 'ops')
  @ApiOperation({ summary: 'Get entity audit history', operationId: 'controlplane_get_entity_history' })
  @ApiResponse({ status: 200, description: 'Entity audit history', type: [AuditLogEntity] })
  async getEntityHistory(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ): Promise<AuditLogEntity[]> {
    return this.auditService.getEntityHistory(entityType, entityId);
  }
}
