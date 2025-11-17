import { Entity, PrimaryKey, Property, Enum, Index } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

export enum MrfAuditEntityType {
  REPORT = 'report',
  MATCH = 'match',
  CLAIM = 'claim',
  CHAT_MESSAGE = 'chat_message',
}

export enum MrfAuditAction {
  CREATE_REPORT = 'create_report',
  UPDATE_REPORT = 'update_report',
  CLOSE_REPORT = 'close_report',
  EXPIRE_REPORT = 'expire_report',
  CREATE_MATCH = 'create_match',
  ACCEPT_MATCH = 'accept_match',
  DECLINE_MATCH = 'decline_match',
  EXPIRE_MATCH = 'expire_match',
  CREATE_CLAIM = 'create_claim',
  VERIFY_CLAIM = 'verify_claim',
  APPROVE_CLAIM = 'approve_claim',
  REJECT_CLAIM = 'reject_claim',
  COMPLETE_CLAIM = 'complete_claim',
  CREATE_MESSAGE = 'create_message',
  MARK_ABUSE = 'mark_abuse',
}

@Entity({ tableName: 'mrf_audit_logs' })
@Index({ properties: ['entity_type', 'entity_id', 'created_at'] })
@Index({ properties: ['user_id', 'created_at'] })
@Index({ properties: ['action', 'created_at'] })
export class MrfAuditLogEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Enum(() => MrfAuditEntityType)
  entity_type!: MrfAuditEntityType;

  @Property({ type: 'varchar', length: 255 })
  entity_id!: string;

  @Enum(() => MrfAuditAction)
  action!: MrfAuditAction;

  @Property({ type: 'varchar', length: 255, nullable: true })
  user_id?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  user_email?: string;

  @Property({ type: 'jsonb', nullable: true })
  old_values?: Record<string, unknown>;

  @Property({ type: 'jsonb', nullable: true })
  new_values?: Record<string, unknown>;

  @Property({ type: 'varchar', length: 500, nullable: true })
  reason?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  ip_address?: string;

  @Property({ type: 'varchar', length: 500, nullable: true })
  user_agent?: string;

  @Property({ type: 'varchar', length: 255, nullable: true })
  trace_id?: string;

  @Property({ type: 'jsonb', nullable: true })
  request_metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();
}
