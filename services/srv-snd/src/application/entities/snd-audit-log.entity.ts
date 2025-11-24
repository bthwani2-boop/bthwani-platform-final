import { Entity, PrimaryKey, Property } from '@mikro-orm/core';

/**
 * SND Audit Log Entity
 */
@Entity({ tableName: 'snd_audit_logs' })
export class SndAuditLogEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string;

  @Property({ type: 'uuid' })
  request_id: string;

  @Property({ type: 'uuid' })
  actor_id: string;

  @Property({ length: 50 })
  actor_role: string;

  @Property({ length: 100 })
  action: string;

  @Property({ type: 'text', nullable: true })
  before_state?: string | null;

  @Property({ type: 'text', nullable: true })
  after_state?: string | null;

  @Property({ type: 'text', nullable: true })
  metadata?: string | null;

  // Audit timestamps
  @Property()
  created_at: Date = new Date();

  constructor(
    request_id: string,
    actor_id: string,
    actor_role: string,
    action: string,
  ) {
    this.request_id = request_id;
    this.actor_id = actor_id;
    this.actor_role = actor_role;
    this.action = action;
  }
}
