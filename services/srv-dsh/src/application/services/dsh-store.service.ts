import { Injectable, NotFoundException } from '@nestjs/common';
import { StoreRepository } from '../../infrastructure/repositories/store.repository';
import { StoreEntity, StoreStatus } from '../../infrastructure/entities/store.entity';
import { LoggerService } from '../../../core/services/logger.service';

@Injectable()
export class DshStoreService {
  constructor(
    private readonly storeRepository: StoreRepository,
    private readonly logger: LoggerService,
  ) {}

  async findByPartnerId(partnerId: string): Promise<StoreEntity[]> {
    return this.storeRepository.findByPartnerId(partnerId);
  }

  async findPrimaryStore(partnerId: string): Promise<StoreEntity | null> {
    return this.storeRepository.findPrimaryStore(partnerId);
  }

  async toggleStoreStatus(
    partnerId: string,
    isOpen: boolean,
    idempotencyKey?: string,
  ): Promise<StoreEntity> {
    const store = await this.storeRepository.findPrimaryStore(partnerId);

    if (!store) {
      throw new NotFoundException('Store not found for partner');
    }

    store.is_open = isOpen;
    if (isOpen) {
      store.opened_at = new Date();
    } else {
      store.closed_at = new Date();
    }

    await this.storeRepository.em.persistAndFlush(store);

    this.logger.log('Store status toggled', {
      partnerId,
      storeId: store.id,
      isOpen,
      idempotencyKey,
    });

    return store;
  }

  async getStoreStatus(partnerId: string): Promise<{
    is_open: boolean;
    updated_at: string;
  }> {
    const store = await this.storeRepository.findPrimaryStore(partnerId);

    if (!store) {
      return {
        is_open: false,
        updated_at: new Date().toISOString(),
      };
    }

    return {
      is_open: store.is_open,
      updated_at: store.updated_at.toISOString(),
    };
  }
}

