import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { ServiceToggleEntity } from '../entities/service-toggle.entity';

@Injectable()
export class ServiceToggleRepository {
  constructor(
    @InjectRepository(ServiceToggleEntity)
    private readonly repository: EntityRepository<ServiceToggleEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(toggle: ServiceToggleEntity): Promise<ServiceToggleEntity> {
    this.em.persist(toggle);
    await this.em.flush();
    return toggle;
  }

  async findOne(id: string): Promise<ServiceToggleEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByServiceCode(serviceCode: string): Promise<ServiceToggleEntity | null> {
    return this.repository.findOne({ service_code: serviceCode });
  }

  async findAll(): Promise<ServiceToggleEntity[]> {
    return this.repository.findAll();
  }

  async findEnabled(): Promise<ServiceToggleEntity[]> {
    return this.repository.find({ enabled: true });
  }

  async update(toggle: ServiceToggleEntity): Promise<ServiceToggleEntity> {
    this.em.persist(toggle);
    await this.em.flush();
    return toggle;
  }
}
