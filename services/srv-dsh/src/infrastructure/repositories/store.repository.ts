import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { StoreEntity, StoreStatus } from '../entities/store.entity';

@Injectable()
export class StoreRepository {
  constructor(
    @InjectRepository(StoreEntity)
    private readonly repository: EntityRepository<StoreEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async findByPartnerId(partnerId: string): Promise<StoreEntity[]> {
    return this.repository.find({ partner_id: partnerId });
  }

  async findActiveByPartnerId(partnerId: string): Promise<StoreEntity[]> {
    return this.repository.find({
      partner_id: partnerId,
      status: StoreStatus.ACTIVE,
    });
  }

  async findById(id: string): Promise<StoreEntity | null> {
    return this.repository.findOne({ id });
  }

  async findPrimaryStore(partnerId: string): Promise<StoreEntity | null> {
    const stores = await this.repository.find({
      partner_id: partnerId,
      status: StoreStatus.ACTIVE,
    });
    return stores.length > 0 ? stores[0] : null;
  }
}

