import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ProviderConfigRepository } from '../../infrastructure/repositories/provider-config.repository';
import { ProviderConfigEntity } from '../../infrastructure/entities/provider-config.entity';
import { LoggerService } from '@core/services/logger.service';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface CreateProviderInput {
  provider_key: string;
  provider_name: string;
  provider_type: string;
  config: Record<string, any>;
  enabled?: boolean;
  health_check_url?: string;
  fallback_provider?: string;
  rate_limit?: number;
}

export interface UpdateProviderInput {
  provider_name?: string;
  config?: Record<string, any>;
  enabled?: boolean;
  health_check_url?: string;
  fallback_provider?: string;
  rate_limit?: number;
}

export interface ProviderHealth {
  providerId: string;
  status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY' | 'UNKNOWN';
  lastChecked: Date;
  responseTime?: number;
  errorMessage?: string;
  consecutiveFailures: number;
}

@Injectable()
export class ProvidersService {
  constructor(
    private readonly providerRepository: ProviderConfigRepository,
    private readonly httpService: HttpService,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Create Provider
   */
  async createProvider(input: CreateProviderInput, userId: string): Promise<ProviderConfigEntity> {
    // Check if provider_key already exists
    const existing = await this.providerRepository.findByProviderKey(input.provider_key);
    if (existing) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/controlplane/provider_exists',
        title: 'Provider Already Exists',
        status: 400,
        code: 'CONTROLPLANE-400-PROVIDER-EXISTS',
        detail: `Provider with key ${input.provider_key} already exists`,
      });
    }

    const provider = new ProviderConfigEntity();
    provider.provider_key = input.provider_key;
    provider.provider_name = input.provider_name;
    provider.provider_type = input.provider_type;
    provider.config = input.config;
    provider.enabled = input.enabled ?? true;
    provider.health_check_url = input.health_check_url;
    provider.fallback_provider = input.fallback_provider;
    provider.rate_limit = input.rate_limit;
    provider.created_by = userId;
    provider.updated_by = userId;

    const saved = await this.providerRepository.create(provider);

    this.logger.log('Provider created', {
      providerId: saved.id,
      providerKey: saved.provider_key,
    });

    return saved;
  }

  /**
   * Get Provider
   */
  async getProvider(providerId: string): Promise<ProviderConfigEntity> {
    const provider = await this.providerRepository.findOne(providerId);
    if (!provider) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/controlplane/provider_not_found',
        title: 'Provider Not Found',
        status: 404,
        code: 'CONTROLPLANE-404-PROVIDER-NOT-FOUND',
        detail: `Provider with id ${providerId} not found`,
      });
    }
    return provider;
  }

  /**
   * List Providers
   */
  async listProviders(filters?: {
    providerType?: string;
    enabled?: boolean;
  }): Promise<ProviderConfigEntity[]> {
    return this.providerRepository.findAll(filters);
  }

  /**
   * Update Provider
   */
  async updateProvider(
    providerId: string,
    input: UpdateProviderInput,
    userId: string,
  ): Promise<ProviderConfigEntity> {
    const provider = await this.getProvider(providerId);

    if (input.provider_name !== undefined) {
      provider.provider_name = input.provider_name;
    }
    if (input.config !== undefined) {
      provider.config = input.config;
    }
    if (input.enabled !== undefined) {
      provider.enabled = input.enabled;
    }
    if (input.health_check_url !== undefined) {
      provider.health_check_url = input.health_check_url;
    }
    if (input.fallback_provider !== undefined) {
      provider.fallback_provider = input.fallback_provider;
    }
    if (input.rate_limit !== undefined) {
      provider.rate_limit = input.rate_limit;
    }
    provider.updated_by = userId;

    const updated = await this.providerRepository.update(provider);

    this.logger.log('Provider updated', {
      providerId: updated.id,
      updatedFields: Object.keys(input),
    });

    return updated;
  }

  /**
   * Get Provider Health
   */
  async getProviderHealth(providerId: string): Promise<ProviderHealth> {
    const provider = await this.getProvider(providerId);

    if (!provider.health_check_url) {
      return {
        providerId: provider.id,
        status: 'UNKNOWN',
        lastChecked: new Date(),
        consecutiveFailures: 0,
      };
    }

    try {
      const startTime = Date.now();
      const response = await firstValueFrom(
        this.httpService.get(provider.health_check_url, {
          timeout: 5000,
        }),
      );
      const responseTime = Date.now() - startTime;

      const isHealthy = response.status >= 200 && response.status < 300;

      return {
        providerId: provider.id,
        status: isHealthy ? 'HEALTHY' : 'DEGRADED',
        lastChecked: new Date(),
        responseTime,
        consecutiveFailures: 0,
      };
    } catch (error) {
      this.logger.warn('Provider health check failed', {
        providerId: provider.id,
        error: error instanceof Error ? error.message : String(error),
      });

      return {
        providerId: provider.id,
        status: 'UNHEALTHY',
        lastChecked: new Date(),
        errorMessage: error instanceof Error ? error.message : String(error),
        consecutiveFailures: 1, // TODO: Track consecutive failures in database
      };
    }
  }
}
