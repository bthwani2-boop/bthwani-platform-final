import { Entity, PrimaryKey, Property, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ChangeType, ApprovalStatus } from '../../domain';

/**
 * Audit Log Entity
 * Complete audit trail for all configuration changes
 */
@Entity({ tableName: 'control_plane_audit_log' })
export class AuditLogEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 50 })
  entity_type!: string; // runtime_var, feature_flag, provider, etc.

  @Property({ type: 'varchar', length: 255 })
  entity_id!: string;

  @Enum({ items: () => ChangeType })
  change_type!: ChangeType;

  @Property({ type: 'jsonb', nullable: true })
  old_value?: Record<string, any>;

  @Property({ type: 'jsonb', nullable: true })
  new_value?: Record<string, any>;

  @Property({ type: 'text', nullable: true })
  reason?: string;

  @Enum({ items: () => ApprovalStatus, default: ApprovalStatus.PENDING })
  approval_status: ApprovalStatus = ApprovalStatus.PENDING;

  @Property({ type: 'varchar', length: 255, nullable: true })
  approved_by?: string;

  @Property({ type: 'timestamp', nullable: true })
  approved_at?: Date;

  @Property({ type: 'varchar', length: 255, nullable: true })
  stepup_token?: string;

  @Property({ type: 'varchar', length: 255 })
  user_id!: string;

  @Property({ type: 'varchar', length: 100 })
  user_role!: string;

  @Property({ type: 'varchar', length: 45 })
  ip_address!: string;

  @Property({ type: 'text' })
  user_agent!: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();
}
