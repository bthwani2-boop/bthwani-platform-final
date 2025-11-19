import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { CaptainAvailabilityEntity } from '../entities/captain-availability.entity';

@Injectable()
export class CaptainAvailabilityRepository {
  constructor(
    @InjectRepository(CaptainAvailabilityEntity)
    private readonly repository: EntityRepository<CaptainAvailabilityEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async findOne(captainId: string): Promise<CaptainAvailabilityEntity | null> {
    return this.repository.findOne({ captain_id: captainId });
  }

  async createOrUpdate(
    availability: CaptainAvailabilityEntity,
  ): Promise<CaptainAvailabilityEntity> {
    this.em.persist(availability);
    await this.em.flush();
    return availability;
  }

  async findAvailableCaptains(): Promise<CaptainAvailabilityEntity[]> {
    return this.repository.find({ is_available: true });
  }
}
