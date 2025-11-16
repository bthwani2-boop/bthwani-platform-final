import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { SosEventEntity } from '../entities/sos-event.entity';

@Injectable()
export class SosEventRepository {
  constructor(
    @InjectRepository(SosEventEntity)
    private readonly repository: EntityRepository<SosEventEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(sosEvent: SosEventEntity): Promise<SosEventEntity> {
    this.em.persist(sosEvent);
    await this.em.flush();
    return sosEvent;
  }

  async findOne(id: string): Promise<SosEventEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByTrip(tripId: string): Promise<SosEventEntity[]> {
    return this.repository.find({ trip_id: tripId }, { orderBy: { created_at: 'DESC' } });
  }
}

