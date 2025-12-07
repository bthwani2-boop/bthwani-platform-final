import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { ProviderConfigEntity } from '../entities/provider-config.entity';

@Injectable()
export class ProviderConfigRepository {
  constructor(
    @InjectRepository(ProviderConfigEntity)
    private readonly repository: EntityRepository<ProviderConfigEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(provider: ProviderConfigEntity): Promise<ProviderConfigEntity> {
    this.em.persist(provider);
    await this.em.flush();
    return provider;
  }

  async findOne(id: string): Promise<ProviderConfigEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByProviderKey(providerKey: string): Promise<ProviderConfigEntity | null> {
    return this.repository.findOne({ provider_key: providerKey });
  }

  async findByProviderName(providerName: string): Promise<ProviderConfigEntity[]> {
    return this.repository.find({ provider_name: providerName });
  }

  async findByProviderType(providerType: string): Promise<ProviderConfigEntity[]> {
    return this.repository.find({ provider_type: providerType });
  }

  async findActive(): Promise<ProviderConfigEntity[]> {
    return this.repository.find({ enabled: true });
  }

  async findAll(filters?: {
    providerType?: string;
    enabled?: boolean;
  }): Promise<ProviderConfigEntity[]> {
    const where: Record<string, unknown> = {};
    if (filters?.providerType) {
      where.provider_type = filters.providerType;
    }
    if (filters?.enabled !== undefined) {
      where.enabled = filters.enabled;
    }
    return this.repository.find(where);
  }

  async update(provider: ProviderConfigEntity): Promise<ProviderConfigEntity> {
    this.em.persist(provider);
    await this.em.flush();
    return provider;
  }

  async delete(id: string): Promise<void> {
    const provider = await this.findOne(id);
    if (provider) {
      this.em.remove(provider);
      await this.em.flush();
    }
  }
}
