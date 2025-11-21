import { Injectable, NotFoundException } from '@nestjs/common';
import { StoreRepository } from '../../infrastructure/repositories/store.repository';
import { StoreEntity, StoreStatus } from '../../infrastructure/entities/store.entity';
import { LoggerService } from '@core/services/logger.service';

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

  async createStore(partnerId: string, body: unknown, idempotencyKey: string): Promise<unknown> {
    // TODO: Create store
    this.logger.log('Store created', { partnerId, body, idempotencyKey });
    return { store_id: 'temp' };
  }

  async getStore(storeId: string): Promise<unknown> {
    const store = await this.storeRepository.findOne(storeId);
    if (!store) {
      throw new NotFoundException(`Store ${storeId} not found`);
    }
    return store;
  }

  async updateStore(storeId: string, body: unknown, idempotencyKey: string): Promise<unknown> {
    const store = await this.getStore(storeId);
    // TODO: Update store
    this.logger.log('Store updated', { storeId, body, idempotencyKey });
    return store;
  }

  async setCommission(storeId: string, body: unknown, idempotencyKey: string): Promise<unknown> {
    const store = await this.getStore(storeId);
    // TODO: Set commission
    this.logger.log('Commission set', { storeId, body, idempotencyKey });
    return { acknowledged: true };
  }

  async setDeliveryModes(storeId: string, body: unknown, idempotencyKey: string): Promise<unknown> {
    const store = await this.getStore(storeId);
    // TODO: Set delivery modes
    this.logger.log('Delivery modes set', { storeId, body, idempotencyKey });
    return { acknowledged: true };
  }

  async setZones(storeId: string, body: unknown, idempotencyKey: string): Promise<unknown> {
    const store = await this.getStore(storeId);
    // TODO: Set zones
    this.logger.log('Zones set', { storeId, body, idempotencyKey });
    return { acknowledged: true };
  }

  async createQuote(userId: string, body: unknown, idempotencyKey: string): Promise<unknown> {
    // TODO: Create quote
    this.logger.log('Quote created', { userId, body, idempotencyKey });
    return { quote_id: 'temp' };
  }

  async listSlots(date?: string): Promise<unknown> {
    // TODO: List slots
    return { slots: [] };
  }
}
