import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { AmnOfferEntity } from '../entities/offer.entity';

@Injectable()
export class OfferRepository {
  constructor(
    @InjectRepository(AmnOfferEntity)
    private readonly repository: EntityRepository<AmnOfferEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(offer: AmnOfferEntity): Promise<AmnOfferEntity> {
    this.em.persist(offer);
    await this.em.flush();
    return offer;
  }

  async findOne(id: string): Promise<AmnOfferEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<AmnOfferEntity | null> {
    return this.repository.findOne({ idempotency_key: idempotencyKey });
  }

  async findByCaptain(
    captainId: string,
    options?: {
      status?: string;
      cursor?: string;
      limit?: number;
    },
  ): Promise<AmnOfferEntity[]> {
    const where: Record<string, unknown> = { captain_id: captainId };
    if (options?.status) {
      where.status = options.status;
    }
    if (options?.cursor) {
      where.created_at = { $lt: new Date(options.cursor) };
    }

    return this.repository.find(where, {
      orderBy: { created_at: 'DESC' },
      ...(options?.limit !== undefined && { limit: options.limit }),
    });
  }

  async findByTrip(tripId: string): Promise<AmnOfferEntity[]> {
    return this.repository.find({ trip_id: tripId }, { orderBy: { created_at: 'DESC' } });
  }

  async update(offer: AmnOfferEntity): Promise<AmnOfferEntity> {
    await this.em.flush();
    return offer;
  }
}

