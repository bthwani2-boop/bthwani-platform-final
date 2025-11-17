import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { SndProviderEntity } from '../entities/provider.entity';

@Injectable()
export class SndProviderRepository {
  constructor(
    @InjectRepository(SndProviderEntity)
    private readonly repository: EntityRepository<SndProviderEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(provider: SndProviderEntity): Promise<SndProviderEntity> {
    this.em.persist(provider);
    await this.em.flush();
    return provider;
  }

  async findOne(id: string): Promise<SndProviderEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByUserId(userId: string): Promise<SndProviderEntity | null> {
    return this.repository.findOne({ user_id: userId });
  }

  async findByCategory(categoryId: string): Promise<SndProviderEntity[]> {
    return this.repository.find({
      is_active: true,
      category_ids: { $contains: [categoryId] },
    });
  }

  async findAvailable(categoryId?: string): Promise<SndProviderEntity[]> {
    const where: Record<string, unknown> = {
      is_active: true,
      is_verified: true,
    };
    if (categoryId) {
      where.category_ids = { $contains: [categoryId] };
    }
    return this.repository.find(where);
  }

  async findAll(options?: {
    isActive?: boolean;
    isVerified?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<SndProviderEntity[]> {
    const where: Record<string, unknown> = {};
    if (options?.isActive !== undefined) {
      where.is_active = options.isActive;
    }
    if (options?.isVerified !== undefined) {
      where.is_verified = options.isVerified;
    }

    const findOptions: { limit?: number; offset?: number } = {};
    if (options?.limit) {
      findOptions.limit = options.limit;
    }
    if (options?.offset) {
      findOptions.offset = options.offset;
    }

    return this.repository.find(where, findOptions);
  }

  async update(provider: SndProviderEntity): Promise<SndProviderEntity> {
    await this.em.flush();
    return provider;
  }

  async delete(id: string): Promise<void> {
    const provider = await this.repository.findOne({ id });
    if (provider) {
      await this.em.removeAndFlush(provider);
    }
  }

  async count(options?: { isActive?: boolean; isVerified?: boolean }): Promise<number> {
    const where: Record<string, unknown> = {};
    if (options?.isActive !== undefined) {
      where.is_active = options.isActive;
    }
    if (options?.isVerified !== undefined) {
      where.is_verified = options.isVerified;
    }
    return this.repository.count(where);
  }
}

