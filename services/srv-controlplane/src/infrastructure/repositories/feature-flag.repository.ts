import { Injectable } from '@nestjs/common';
import { EntityRepository } from '@mikro-orm/postgresql';
import { FeatureFlagEntity } from '../entities/feature-flag.entity';

@Injectable()
export class FeatureFlagRepository extends EntityRepository<FeatureFlagEntity> {
  async findById(id: string): Promise<FeatureFlagEntity | null> {
    return this.findOne({ id });
  }

  async findByKey(flagKey: string): Promise<FeatureFlagEntity | null> {
    return this.findOne({ flag_key: flagKey });
  }

  async findAll(filters?: {
    serviceRef?: string;
    enabled?: boolean;
  }): Promise<FeatureFlagEntity[]> {
    const where: any = {};

    if (filters?.serviceRef) {
      where.service_ref = filters.serviceRef;
    }
    if (filters?.enabled !== undefined) {
      where.enabled = filters.enabled;
    }

    return this.find(where, {
      orderBy: { created_at: 'DESC' }
    });
  }

  async findByService(serviceRef: string): Promise<FeatureFlagEntity[]> {
    return this.find({ service_ref: serviceRef }, {
      orderBy: { flag_key: 'ASC' }
    });
  }

  async findEnabledFlags(): Promise<FeatureFlagEntity[]> {
    return this.find({ enabled: true }, {
      orderBy: { service_ref: 'ASC', flag_key: 'ASC' }
    });
  }

  async save(entity: FeatureFlagEntity): Promise<FeatureFlagEntity> {
    await this.persistAndFlush(entity);
    return entity;
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.nativeDelete({ id });
    return result > 0;
  }
}
