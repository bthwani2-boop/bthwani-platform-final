import { Injectable, BadRequestException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { SndRequestRepository } from '../repositories/request.repository';
import { SndConfigRepository } from '../repositories/snd-config.repository';
import { SndProviderService } from './provider.service';
import {
  SndRequestEntity,
  SndRequestType,
  SndRoutingType,
  SndRequestStatus,
} from '../../infrastructure/entities/request.entity';
import { SndConfigScope } from '../../infrastructure/entities/snd-config.entity';

@Injectable()
export class RoutingEngineService {
  constructor(
    private readonly requestRepository: SndRequestRepository,
    private readonly configRepository: SndConfigRepository,
    private readonly providerService: SndProviderService,
    private readonly logger: LoggerService,
  ) {}

  async routeRequest(request: SndRequestEntity): Promise<SndRoutingType> {
    // SND now only supports specialized services
    // All requests are specialized, so route to specialized provider or manual queue
    if (request.type !== SndRequestType.SPECIALIZED) {
      throw new Error(
        'SND only supports specialized service requests. Instant requests have been migrated to DSH Thwani.',
      );
    }

    // Check routing policy from config
    const routingConfigOptions: {
      scope?: SndConfigScope;
      categoryId?: string;
    } = {
      scope: SndConfigScope.CATEGORY,
    };
    if (request.category_id !== undefined) {
      routingConfigOptions.categoryId = request.category_id;
    }
    const routingConfig = await this.configRepository.findByKey(
      'routing.policy',
      routingConfigOptions,
    );

    if (!routingConfig) {
      const globalConfig = await this.configRepository.findByKey('routing.policy', {
        scope: SndConfigScope.GLOBAL,
      });
      if (globalConfig && globalConfig.value) {
        const policy = globalConfig.value.policy as string;
        if (policy === 'manual') {
          return SndRoutingType.MANUAL_QUEUE;
        }
      }
    } else if (routingConfig.value) {
      const policy = routingConfig.value.policy as string;
      if (policy === 'manual') {
        return SndRoutingType.MANUAL_QUEUE;
      }
    }

    // Default: route to specialized provider
    return SndRoutingType.SPECIALIZED_PROVIDER;
  }

  async assignProvider(request: SndRequestEntity, providerId: string): Promise<void> {
    if (request.type !== SndRequestType.SPECIALIZED) {
      throw new Error(
        'SND only supports specialized service requests. Instant requests have been migrated to DSH Thwani.',
      );
    }

    if (request.status !== SndRequestStatus.ROUTED && request.status !== SndRequestStatus.PENDING) {
      throw new Error(`Cannot assign provider to request in status ${request.status}`);
    }

    // Validate provider exists and is active/verified
    const isValid = await this.providerService.validateProvider(providerId);
    if (!isValid) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/snd/invalid_provider',
        title: 'Invalid Provider',
        status: 400,
        code: 'SND-400-INVALID-PROVIDER',
        detail: `Provider ${providerId} is not active or verified`,
      });
    }

    // Check if provider supports the request's category
    if (request.category_id) {
      const provider = await this.providerService.getProvider(providerId);
      if (provider.category_ids && !provider.category_ids.includes(request.category_id)) {
        throw new BadRequestException({
          type: 'https://errors.bthwani.com/snd/provider_category_mismatch',
          title: 'Provider Category Mismatch',
          status: 400,
          code: 'SND-400-PROVIDER-CATEGORY-MISMATCH',
          detail: `Provider does not support category ${request.category_id}`,
        });
      }
    }

    request.assigned_provider_id = providerId;
    request.routing_type = SndRoutingType.SPECIALIZED_PROVIDER;
    if (request.status === SndRequestStatus.PENDING) {
      request.status = SndRequestStatus.ROUTED;
      request.routed_at = new Date();
    }
    await this.requestRepository.update(request.id, request);
  }
}
