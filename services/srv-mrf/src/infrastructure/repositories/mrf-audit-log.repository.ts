import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { MrfAuditLogEntity } from '../entities/mrf-audit-log.entity';

@Injectable()
export class MrfAuditLogRepository {
  constructor(
    @InjectRepository(MrfAuditLogEntity)
    private readonly repository: EntityRepository<MrfAuditLogEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(auditLog: MrfAuditLogEntity): Promise<MrfAuditLogEntity> {
    this.em.persist(auditLog);
    await this.em.flush();
    return auditLog;
  }

  async findByEntity(
    entityType: string,
    entityId: string,
    limit = 100,
  ): Promise<MrfAuditLogEntity[]> {
    return this.repository.find(
      {
        entity_type: entityType,
        entity_id: entityId,
      },
      {
        orderBy: { created_at: 'DESC' },
        limit,
      },
    );
  }

  async findByUser(userId: string, limit = 100): Promise<MrfAuditLogEntity[]> {
    return this.repository.find(
      {
        user_id: userId,
      },
      {
        orderBy: { created_at: 'DESC' },
        limit,
      },
    );
  }

  async findByAction(action: string, limit = 100): Promise<MrfAuditLogEntity[]> {
    return this.repository.find(
      {
        action,
      },
      {
        orderBy: { created_at: 'DESC' },
        limit,
      },
    );
  }
}

