import { Injectable } from '@nestjs/common';
import { AuditLogRepository } from '../../infrastructure/repositories/audit-log.repository';
import { AuditLogEntity, ChangeType, ApprovalStatus } from '../../infrastructure/entities/audit-log.entity';
import { LoggerService } from '@core/services/logger.service';

export interface AuditLogQuery {
  entityType?: string;
  entityId?: string;
  userId?: string;
  changeType?: ChangeType;
  approvalStatus?: ApprovalStatus;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  cursor?: string;
}

@Injectable()
export class AuditService {
  constructor(
    private readonly auditLogRepository: AuditLogRepository,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Log Change
   */
  async logChange(
    entityType: string,
    entityId: string,
    changeType: ChangeType,
    oldValue: Record<string, any> | null,
    newValue: Record<string, any> | null,
    reason: string,
    userId: string,
    userRole: string,
    approvalStatus: ApprovalStatus = ApprovalStatus.PENDING,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLogEntity> {
    const auditLog = new AuditLogEntity();
    auditLog.entity_type = entityType;
    auditLog.entity_id = entityId;
    auditLog.change_type = changeType;
    auditLog.old_value = oldValue;
    auditLog.new_value = newValue;
    auditLog.reason = reason;
    auditLog.approval_status = approvalStatus;
    auditLog.user_id = userId;
    auditLog.user_role = userRole;
    auditLog.ip_address = ipAddress || 'unknown';
    auditLog.user_agent = userAgent || 'unknown';

    const saved = await this.auditLogRepository.create(auditLog);

    this.logger.log('Audit log created', {
      auditLogId: saved.id,
      entityType,
      entityId,
      changeType,
    });

    return saved;
  }

  /**
   * Get Audit Log
   */
  async getAuditLog(auditLogId: string): Promise<AuditLogEntity> {
    const auditLog = await this.auditLogRepository.findOne(auditLogId);
    if (!auditLog) {
      throw new Error(`Audit log ${auditLogId} not found`);
    }
    return auditLog;
  }

  /**
   * Query Audit Logs
   */
  async queryAuditLogs(query: AuditLogQuery): Promise<AuditLogEntity[]> {
    // TODO: Implement query method in repository
    // For now, use findByEntity if entityType and entityId are provided
    if (query.entityType && query.entityId) {
      return this.auditLogRepository.findByEntity(query.entityType, query.entityId);
    }
    // Otherwise, return recent logs (limit 100)
    const limit = query.limit || 100;
    return this.auditLogRepository.find({}, { limit, orderBy: { created_at: 'DESC' } });
  }

  /**
   * Get Audit History for Entity
   */
  async getEntityHistory(entityType: string, entityId: string): Promise<AuditLogEntity[]> {
    return this.auditLogRepository.findByEntity(entityType, entityId);
  }
}
