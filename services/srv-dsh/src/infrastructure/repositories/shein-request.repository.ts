import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { SheinRequestEntity, SheinRequestStatus } from '../entities/shein-request.entity';

@Injectable()
export class SheinRequestRepository {
  constructor(
    @InjectRepository(SheinRequestEntity)
    private readonly repository: EntityRepository<SheinRequestEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async findById(id: string): Promise<SheinRequestEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByUserId(
    userId: string,
    status?: SheinRequestStatus,
    limit = 20,
    cursor?: string,
  ): Promise<SheinRequestEntity[]> {
    const where: { user_id: string; status?: SheinRequestStatus } = { user_id: userId };
    if (status) {
      where.status = status;
    }
    const query = this.repository
      .createQueryBuilder('sr')
      .where(where)
      .orderBy({ created_at: 'DESC' });
    if (cursor) {
      query.andWhere({ created_at: { $lt: new Date(cursor) } });
    }
    query.limit(limit);
    return query.getResult();
  }

  async findByStatus(status: SheinRequestStatus, limit = 50): Promise<SheinRequestEntity[]> {
    return this.repository.find({ status }, { limit, orderBy: { created_at: 'ASC' } });
  }

  async findByIdempotencyKey(key: string): Promise<SheinRequestEntity | null> {
    return this.repository.findOne({ idempotency_key: key });
  }

  async create(entity: SheinRequestEntity): Promise<SheinRequestEntity> {
    this.em.persist(entity);
    await this.em.flush();
    return entity;
  }

  async update(entity: SheinRequestEntity): Promise<SheinRequestEntity> {
    this.em.persist(entity);
    await this.em.flush();
    return entity;
  }
}
