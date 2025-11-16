import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { TripEntity } from '../entities/trip.entity';

@Injectable()
export class TripRepository {
  constructor(
    @InjectRepository(TripEntity)
    private readonly repository: EntityRepository<TripEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(trip: TripEntity): Promise<TripEntity> {
    this.em.persist(trip);
    await this.em.flush();
    return trip;
  }

  async findOne(id: string): Promise<TripEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<TripEntity | null> {
    return this.repository.findOne({ idempotency_key: idempotencyKey });
  }

  async findByPassenger(
    passengerId: string,
    options?: {
      status?: string;
      cursor?: string;
      limit?: number;
    },
  ): Promise<TripEntity[]> {
    const where: Record<string, unknown> = { passenger_id: passengerId };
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

  async findByCaptain(
    captainId: string,
    options?: {
      status?: string;
      cursor?: string;
      limit?: number;
    },
  ): Promise<TripEntity[]> {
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

  async update(trip: TripEntity): Promise<TripEntity> {
    await this.em.flush();
    return trip;
  }
}

