import { Injectable, Inject } from '@nestjs/common';
import { LoggerService } from '../core/services/logger.service';
import { MetricsService, CacheMetrics } from './metrics.service';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  keyPrefix?: string;
}

export interface CacheEntry<T = any> {
  data: T;
  expiry: number;
  created: number;
}

@Injectable()
export class CacheService {
  private cache: Map<string, CacheEntry> = new Map();
  private readonly defaultTTL = 300; // 5 minutes
  private readonly cleanupInterval = 60000; // 1 minute

  constructor(
    private readonly logger: LoggerService,
    private readonly metricsService: MetricsService,
  ) {
    // Start cleanup interval
    setInterval(() => this.cleanup(), this.cleanupInterval);
  }

  async get<T>(key: string): Promise<T | null> {
    const startTime = Date.now();
    const fullKey = this.getFullKey(key);
    const entry = this.cache.get(fullKey);

    if (!entry) {
      this.recordCacheMetric('miss', key, Date.now() - startTime);
      return null;
    }

    if (Date.now() > entry.expiry) {
      this.cache.delete(fullKey);
      this.recordCacheMetric('miss', key, Date.now() - startTime);
      return null;
    }

    this.recordCacheMetric('hit', key, Date.now() - startTime);
    return entry.data;
  }

  async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<void> {
    const startTime = Date.now();
    const fullKey = this.getFullKey(key, options.keyPrefix);
    const ttl = options.ttl || this.defaultTTL;
    const expiry = Date.now() + (ttl * 1000);

    const entry: CacheEntry<T> = {
      data: value,
      expiry,
      created: Date.now(),
    };

    this.cache.set(fullKey, entry);
    this.recordCacheMetric('set', key, Date.now() - startTime);
  }

  async delete(key: string, keyPrefix?: string): Promise<boolean> {
    const startTime = Date.now();
    const fullKey = this.getFullKey(key, keyPrefix);
    const deleted = this.cache.delete(fullKey);

    if (deleted) {
      this.recordCacheMetric('delete', key, Date.now() - startTime);
    }

    return deleted;
  }

  async clear(pattern?: string): Promise<void> {
    if (!pattern) {
      this.cache.clear();
      return;
    }

    // Clear keys matching pattern
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  async has(key: string, keyPrefix?: string): Promise<boolean> {
    const fullKey = this.getFullKey(key, keyPrefix);
    const entry = this.cache.get(fullKey);

    if (!entry) {
      return false;
    }

    if (Date.now() > entry.expiry) {
      this.cache.delete(fullKey);
      return false;
    }

    return true;
  }

  // Get cache statistics
  getStats() {
    const total = this.cache.size;
    let expired = 0;
    let active = 0;

    const now = Date.now();
    for (const entry of this.cache.values()) {
      if (now > entry.expiry) {
        expired++;
      } else {
        active++;
      }
    }

    return {
      total,
      active,
      expired,
      hitRate: this.metricsService.getMetricsSummary().cache.hitRate,
    };
  }

  private getFullKey(key: string, keyPrefix?: string): string {
    const prefix = keyPrefix || 'dsh';
    return `${prefix}:${key}`;
  }

  private recordCacheMetric(operation: CacheMetrics['operation'], key: string, duration?: number): void {
    this.metricsService.recordCacheMetric({
      operation,
      key,
      duration,
    });
  }

  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiry) {
        this.cache.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      this.logger.debug(`Cache cleanup: removed ${cleaned} expired entries`);
    }
  }

  // Cache decorator
  static cached(ttl?: number, keyPrefix?: string) {
    return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
      const method = descriptor.value;

      descriptor.value = async function (...args: any[]) {
        const cacheService = this.cacheService;
        if (!cacheService) {
          return method.apply(this, args);
        }

        const cacheKey = `${propertyName}:${JSON.stringify(args)}`;

        // Try to get from cache first
        const cached = await cacheService.get(cacheKey);
        if (cached !== null) {
          return cached;
        }

        // Execute method and cache result
        const result = await method.apply(this, args);
        await cacheService.set(cacheKey, result, { ttl, keyPrefix });

        return result;
      };

      return descriptor;
    };
  }
}
