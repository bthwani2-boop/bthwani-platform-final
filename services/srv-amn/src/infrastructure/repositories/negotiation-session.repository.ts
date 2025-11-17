import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { NegotiationSessionEntity } from '../entities/negotiation-session.entity';

@Injectable()
export class NegotiationSessionRepository {
  constructor(
    @InjectRepository(NegotiationSessionEntity)
    private readonly repository: EntityRepository<NegotiationSessionEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(session: NegotiationSessionEntity): Promise<NegotiationSessionEntity> {
    this.em.persist(session);
    await this.em.flush();
    return session;
  }

  async findOne(id: string): Promise<NegotiationSessionEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<NegotiationSessionEntity | null> {
    return this.repository.findOne({ idempotency_key: idempotencyKey });
  }

  async findByTrip(tripId: string): Promise<NegotiationSessionEntity[]> {
    return this.repository.find({ trip_id: tripId }, { orderBy: { created_at: 'DESC' } });
  }

  async findByOffer(offerId: string): Promise<NegotiationSessionEntity | null> {
    return this.repository.findOne({ offer_id: offerId }, { orderBy: { created_at: 'DESC' } });
  }

  async update(session: NegotiationSessionEntity): Promise<NegotiationSessionEntity> {
    await this.em.flush();
    return session;
  }
}

