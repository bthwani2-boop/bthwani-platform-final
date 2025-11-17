import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { SndProviderRepository } from '../../infrastructure/repositories/provider.repository';
import { SndProviderEntity } from '../../infrastructure/entities/provider.entity';
import { SndAuditLogger } from './audit-logger.service';
import { LoggerService } from '../../../core/services/logger.service';

export interface CreateProviderDto {
  user_id: string;
  name: string;
  email?: string;
  phone?: string;
  category_ids?: string[];
  contact_info?: {
    address?: string;
    city?: string;
    region?: string;
    location?: { lat: number; lon: number };
  };
  metadata?: Record<string, unknown>;
}

export interface UpdateProviderDto {
  name?: string;
  email?: string;
  phone?: string;
  category_ids?: string[];
  is_active?: boolean;
  is_verified?: boolean;
  contact_info?: {
    address?: string;
    city?: string;
    region?: string;
    location?: { lat: number; lon: number };
  };
  metadata?: Record<string, unknown>;
}

@Injectable()
export class SndProviderService {
  constructor(
    private readonly providerRepository: SndProviderRepository,
    private readonly auditLogger: SndAuditLogger,
    private readonly logger: LoggerService,
  ) {}

  async createProvider(createDto: CreateProviderDto, userId: string): Promise<SndProviderEntity> {
    // Check if provider with this user_id already exists
    const existing = await this.providerRepository.findByUserId(createDto.user_id);
    if (existing) {
      throw new ConflictException({
        type: 'https://errors.bthwani.com/snd/provider_already_exists',
        title: 'Provider Already Exists',
        status: 409,
        code: 'SND-409-PROVIDER-EXISTS',
        detail: `Provider with user_id ${createDto.user_id} already exists`,
      });
    }

    const provider = new SndProviderEntity();
    provider.user_id = createDto.user_id;
    provider.name = createDto.name;
    if (createDto.email !== undefined) {
      provider.email = createDto.email;
    }
    if (createDto.phone !== undefined) {
      provider.phone = createDto.phone;
    }
    if (createDto.category_ids !== undefined) {
      provider.category_ids = createDto.category_ids;
    }
    if (createDto.contact_info !== undefined) {
      provider.contact_info = createDto.contact_info;
    }
    if (createDto.metadata !== undefined) {
      provider.metadata = createDto.metadata;
    }

    const saved = await this.providerRepository.create(provider);

    await this.auditLogger.log({
      entityType: 'provider',
      entityId: saved.id,
      action: 'create',
      userId,
      newValues: {
        user_id: saved.user_id,
        name: saved.name,
        category_ids: saved.category_ids,
      },
    });

    return saved;
  }

  async updateProvider(
    providerId: string,
    updateDto: UpdateProviderDto,
    userId: string,
  ): Promise<SndProviderEntity> {
    const provider = await this.providerRepository.findOne(providerId);
    if (!provider) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/snd/provider_not_found',
        title: 'Provider Not Found',
        status: 404,
        code: 'SND-404-PROVIDER-NOT-FOUND',
        detail: `Provider ${providerId} not found`,
      });
    }

    const oldValues = {
      name: provider.name,
      is_active: provider.is_active,
      is_verified: provider.is_verified,
      category_ids: provider.category_ids,
    };

    if (updateDto.name !== undefined) {
      provider.name = updateDto.name;
    }
    if (updateDto.email !== undefined) {
      provider.email = updateDto.email;
    }
    if (updateDto.phone !== undefined) {
      provider.phone = updateDto.phone;
    }
    if (updateDto.category_ids !== undefined) {
      provider.category_ids = updateDto.category_ids;
    }
    if (updateDto.is_active !== undefined) {
      provider.is_active = updateDto.is_active;
    }
    if (updateDto.is_verified !== undefined) {
      provider.is_verified = updateDto.is_verified;
    }
    if (updateDto.contact_info !== undefined) {
      provider.contact_info = updateDto.contact_info;
    }
    if (updateDto.metadata !== undefined) {
      provider.metadata = updateDto.metadata;
    }

    const updated = await this.providerRepository.update(provider);

    await this.auditLogger.log({
      entityType: 'provider',
      entityId: providerId,
      action: 'update',
      userId,
      oldValues,
      newValues: {
        name: updated.name,
        is_active: updated.is_active,
        is_verified: updated.is_verified,
        category_ids: updated.category_ids,
      },
    });

    return updated;
  }

  async getProvider(providerId: string): Promise<SndProviderEntity> {
    const provider = await this.providerRepository.findOne(providerId);
    if (!provider) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/snd/provider_not_found',
        title: 'Provider Not Found',
        status: 404,
        code: 'SND-404-PROVIDER-NOT-FOUND',
        detail: `Provider ${providerId} not found`,
      });
    }
    return provider;
  }

  async getProviderByUserId(userId: string): Promise<SndProviderEntity | null> {
    return this.providerRepository.findByUserId(userId);
  }

  async listProviders(options?: {
    isActive?: boolean;
    isVerified?: boolean;
    categoryId?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ items: SndProviderEntity[]; total: number }> {
    if (options?.categoryId) {
      const items = await this.providerRepository.findByCategory(options.categoryId);
      return { items, total: items.length };
    }

    const items = await this.providerRepository.findAll({
      isActive: options?.isActive,
      isVerified: options?.isVerified,
      limit: options?.limit,
      offset: options?.offset,
    });

    const total = await this.providerRepository.count({
      isActive: options?.isActive,
      isVerified: options?.isVerified,
    });

    return { items, total };
  }

  async findAvailableProviders(categoryId?: string): Promise<SndProviderEntity[]> {
    return this.providerRepository.findAvailable(categoryId);
  }

  async deleteProvider(providerId: string, userId: string): Promise<void> {
    const provider = await this.providerRepository.findOne(providerId);
    if (!provider) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/snd/provider_not_found',
        title: 'Provider Not Found',
        status: 404,
        code: 'SND-404-PROVIDER-NOT-FOUND',
        detail: `Provider ${providerId} not found`,
      });
    }

    await this.providerRepository.delete(providerId);

    await this.auditLogger.log({
      entityType: 'provider',
      entityId: providerId,
      action: 'delete',
      userId,
      oldValues: {
        user_id: provider.user_id,
        name: provider.name,
      },
    });
  }

  async validateProvider(providerId: string): Promise<boolean> {
    const provider = await this.providerRepository.findOne(providerId);
    return provider !== null && provider.is_active && provider.is_verified;
  }
}

