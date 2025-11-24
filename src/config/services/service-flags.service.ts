/**
 * Service Flags Service
 * 
 * Manages service flags persistence and retrieval from database.
 * Integrates with admin dashboard for runtime control.
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/core';
import { RuntimeConfigEntity } from '../entities/runtime-config.entity';
import {
  ServiceFlagsConfig,
  ServiceFlag,
  ServiceFlagsProvider,
} from '@bthwani/http-core';

const SERVICE_FLAGS_KEY = 'service_flags';

@Injectable()
export class ServiceFlagsService implements ServiceFlagsProvider {
  constructor(
    @InjectRepository(RuntimeConfigEntity)
    private readonly configRepo: EntityRepository<RuntimeConfigEntity>,
  ) {}

  /**
   * Get all service flags from database
   */
  async getFlags(): Promise<ServiceFlagsConfig> {
    const config = await this.configRepo.findOne({ key: SERVICE_FLAGS_KEY });
    
    if (!config || !config.value) {
      // Return defaults if not configured
      return this.getDefaultFlags();
    }
    
    try {
      return JSON.parse(config.value || '{}') as ServiceFlagsConfig;
    } catch (error) {
      console.error('[ServiceFlagsService] Failed to parse flags from database', error);
      return this.getDefaultFlags();
    }
  }

  /**
   * Update a service flag in database
   */
  async updateFlag(service: string, flag: Partial<ServiceFlag>): Promise<void> {
    const currentConfig = await this.getFlags();
    
    // Update the flag
    if (!currentConfig.flags[service]) {
      currentConfig.flags[service] = {
        service,
        enabled: true,
      };
    }
    
    Object.assign(currentConfig.flags[service], flag);
    currentConfig.lastUpdated = new Date().toISOString();
    
    // Save to database
    let config = await this.configRepo.findOne({ key: SERVICE_FLAGS_KEY });
    
    const em = this.configRepo.getEntityManager();

    if (!config) {
      config = new RuntimeConfigEntity();
      config.key = SERVICE_FLAGS_KEY;
      config.value = JSON.stringify(currentConfig);
      config.description = 'Service flags configuration for enabling/disabling services and endpoints';
      config.isSensitive = false;
      em.persist(config);
    } else {
      config.value = JSON.stringify(currentConfig);
      config.updatedAt = new Date();
    }

    await em.flush();
  }

  /**
   * Get default service flags configuration
   */
  private getDefaultFlags(): ServiceFlagsConfig {
    const services = [
      'dsh', 'wlt', 'arb', 'esf', 'mrf', 'knz', 'amn', 'kwd', 'snd', 'partner', 'assets', 'fin', 'hr'
    ];
    
    const flags: Record<string, ServiceFlag> = {};
    
    for (const service of services) {
      flags[service] = {
        service,
        enabled: true,
        metadata: {
          description: `${service.toUpperCase()} Service`,
        },
      };
    }
    
    return {
      flags,
      version: '1.0.0',
      lastUpdated: new Date().toISOString(),
    };
  }

  /**
   * Reset all flags to defaults
   */
  async resetFlags(): Promise<void> {
    const defaults = this.getDefaultFlags();
    const em = this.configRepo.getEntityManager();

    let config = await this.configRepo.findOne({ key: SERVICE_FLAGS_KEY });

    if (!config) {
      config = new RuntimeConfigEntity();
      config.key = SERVICE_FLAGS_KEY;
      config.value = JSON.stringify(defaults);
      config.description = 'Service flags configuration for enabling/disabling services and endpoints';
      config.isSensitive = false;
      em.persist(config);
    } else {
      config.value = JSON.stringify(defaults);
      config.updatedAt = new Date();
    }

    await em.flush();
  }
}

