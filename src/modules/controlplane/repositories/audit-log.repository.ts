import { Injectable } from '@nestjs/common';
import { EntityRepository } from '@mikro-orm/postgresql';
import { AuditLogEntity } from '../entities/audit-log.entity';
import { ChangeType, ApprovalStatus } from '../../domain';

@Injectable()
export class AuditLogRepository extends EntityRepository<AuditLogEntity> {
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
    approvedBy?: string,
    stepupToken?: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<AuditLogEntity> {
    const entity = new AuditLogEntity();
    entity.entity_type = entityType;
    entity.entity_id = entityId;
    entity.change_type = changeType;
    entity.old_value = oldValue;
    entity.new_value = newValue;
    entity.reason = reason;
    entity.approval_status = approvalStatus;
    entity.approved_by = approvedBy;
    entity.stepup_token = stepupToken;
    entity.user_id = userId;
    entity.user_role = userRole;
    entity.ip_address = ipAddress || 'unknown';
    entity.user_agent = userAgent || 'unknown';

    await this.persistAndFlush(entity);
    return entity;
  }

  async getEntityHistory(entityType: string, entityId: string): Promise<AuditLogEntity[]> {
    return this.find(
      { entity_type: entityType, entity_id: entityId },
      { orderBy: { created_at: 'DESC' } }
    );
  }

  async getPendingApprovals(): Promise<AuditLogEntity[]> {
    return this.find(
      { approval_status: ApprovalStatus.PENDING },
      { orderBy: { created_at: 'ASC' } }
    );
  }

  async approveChange(
    auditLogId: string,
    approvedBy: string
  ): Promise<AuditLogEntity> {
    const entity = await this.findOne({ id: auditLogId });
    if (!entity) {
      throw new Error(`Audit log entry ${auditLogId} not found`);
    }

    entity.approval_status = ApprovalStatus.APPROVED;
    entity.approved_by = approvedBy;
    entity.approved_at = new Date();

    await this.persistAndFlush(entity);
    return entity;
  }

  async rejectChange(
    auditLogId: string,
    approvedBy: string,
    reason: string
  ): Promise<AuditLogEntity> {
    const entity = await this.findOne({ id: auditLogId });
    if (!entity) {
      throw new Error(`Audit log entry ${auditLogId} not found`);
    }

    entity.approval_status = ApprovalStatus.REJECTED;
    entity.approved_by = approvedBy;
    entity.approved_at = new Date();
    entity.reason = reason;

    await this.persistAndFlush(entity);
    return entity;
  }

  async getUserActivity(userId: string, limit: number = 50): Promise<AuditLogEntity[]> {
    return this.find(
      { user_id: userId },
      {
        orderBy: { created_at: 'DESC' },
        limit
      }
    );
  }

  async getRecentChanges(hours: number = 24): Promise<AuditLogEntity[]> {
    const since = new Date(Date.now() - (hours * 60 * 60 * 1000));
    return this.find(
      { created_at: { $gte: since } },
      { orderBy: { created_at: 'DESC' } }
    );
  }

  async save(entity: AuditLogEntity): Promise<AuditLogEntity> {
    await this.persistAndFlush(entity);
    return entity;
  }
}
