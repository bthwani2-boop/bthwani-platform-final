import { Injectable, Inject, Logger } from '@nestjs/common';
import { Redis } from 'ioredis';
import { LoggerService } from '../../core/services/logger.service';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  keyPrefix?: string;
}

export interface CacheStats {
  hits: number;
  misses: number;
  sets: number;
  deletes: number;
  hitRate: number;
}

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private stats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0,
  };

  constructor(
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
    private readonly loggerService: LoggerService,
  ) {
    // Setup Redis event handlers
    this.redis.on('error', (error) => {
      this.logger.error('Redis connection error', error);
    });

    this.redis.on('connect', () => {
      this.logger.log('Connected to Redis');
    });
  }

  /**
   * Get value from cache
   */
  async get<T = any>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);
      if (value) {
        this.stats.hits++;
        return JSON.parse(value);
      } else {
        this.stats.misses++;
        return null;
      }
    } catch (error) {
      this.logger.error(`Cache get error for key ${key}`, error);
      return null;
    }
  }

  /**
   * Set value in cache with TTL
   */
  async set<T = any>(
    key: string,
    value: T,
    options: CacheOptions = {}
  ): Promise<void> {
    try {
      const { ttl = 3600, keyPrefix = '' } = options;
      const fullKey = keyPrefix ? `${keyPrefix}:${key}` : key;

      await this.redis.setex(fullKey, ttl, JSON.stringify(value));
      this.stats.sets++;

      this.logger.debug(`Cache set: ${fullKey} (TTL: ${ttl}s)`);
    } catch (error) {
      this.logger.error(`Cache set error for key ${key}`, error);
    }
  }

  /**
   * Delete value from cache
   */
  async delete(key: string, keyPrefix = ''): Promise<void> {
    try {
      const fullKey = keyPrefix ? `${keyPrefix}:${key}` : key;
      await this.redis.del(fullKey);
      this.stats.deletes++;

      this.logger.debug(`Cache delete: ${fullKey}`);
    } catch (error) {
      this.logger.error(`Cache delete error for key ${key}`, error);
    }
  }

  /**
   * Delete multiple keys by pattern
   */
  async deleteByPattern(pattern: string): Promise<void> {
    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
        this.stats.deletes += keys.length;
        this.logger.debug(`Cache delete pattern ${pattern}: ${keys.length} keys`);
      }
    } catch (error) {
      this.logger.error(`Cache delete pattern error for ${pattern}`, error);
    }
  }

  /**
   * Check if key exists
   */
  async exists(key: string, keyPrefix = ''): Promise<boolean> {
    try {
      const fullKey = keyPrefix ? `${keyPrefix}:${key}` : key;
      const result = await this.redis.exists(fullKey);
      return result === 1;
    } catch (error) {
      this.logger.error(`Cache exists error for key ${key}`, error);
      return false;
    }
  }

  /**
   * Get or set value with function
   */
  async getOrSet<T = any>(
    key: string,
    factory: () => Promise<T>,
    options: CacheOptions = {}
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const value = await factory();
    await this.set(key, value, options);
    return value;
  }

  /**
   * Increment counter
   */
  async increment(key: string, amount = 1): Promise<number> {
    try {
      const result = await this.redis.incrby(key, amount);
      return result;
    } catch (error) {
      this.logger.error(`Cache increment error for key ${key}`, error);
      return 0;
    }
  }

  /**
   * Set hash field
   */
  async hset(key: string, field: string, value: any): Promise<void> {
    try {
      await this.redis.hset(key, field, JSON.stringify(value));
    } catch (error) {
      this.logger.error(`Cache hset error for key ${key}, field ${field}`, error);
    }
  }

  /**
   * Get hash field
   */
  async hget<T = any>(key: string, field: string): Promise<T | null> {
    try {
      const value = await this.redis.hget(key, field);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      this.logger.error(`Cache hget error for key ${key}, field ${field}`, error);
      return null;
    }
  }

  /**
   * Get all hash fields
   */
  async hgetall(key: string): Promise<Record<string, any>> {
    try {
      const result = await this.redis.hgetall(key);
      const parsed: Record<string, any> = {};

      for (const [field, value] of Object.entries(result)) {
        try {
          parsed[field] = JSON.parse(value);
        } catch {
          parsed[field] = value;
        }
      }

      return parsed;
    } catch (error) {
      this.logger.error(`Cache hgetall error for key ${key}`, error);
      return {};
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    const total = this.stats.hits + this.stats.misses;
    const hitRate = total > 0 ? (this.stats.hits / total) * 100 : 0;

    return {
      ...this.stats,
      hitRate: Math.round(hitRate * 100) / 100,
    };
  }

  /**
   * Reset cache statistics
   */
  resetStats(): void {
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
    };
  }

  /**
   * Clear all cache
   */
  async clear(): Promise<void> {
    try {
      await this.redis.flushall();
      this.logger.warn('Cache cleared completely');
    } catch (error) {
      this.logger.error('Cache clear error', error);
    }
  }

  /**
   * Health check
   */
  async ping(): Promise<boolean> {
    try {
      const result = await this.redis.ping();
      return result === 'PONG';
    } catch (error) {
      this.logger.error('Cache ping error', error);
      return false;
    }
  }

  // Specific caching methods for common use cases

  /**
   * Cache user profile
   */
  async getUserProfile(userId: string) {
    return this.getOrSet(
      `user:${userId}:profile`,
      async () => {
        // This would call user service
        // For now, return mock data
        return {
          id: userId,
          name: 'User Name',
          phone: '+967123456789',
          email: 'user@example.com',
        };
      },
      { ttl: 3600 } // 1 hour
    );
  }

  /**
   * Cache order details
   */
  async getOrderDetails(orderId: string) {
    return this.getOrSet(
      `order:${orderId}:details`,
      async () => {
        // This would call order service
        // For now, return mock data
        return {
          id: orderId,
          status: 'confirmed',
          items: [],
          total: 15000,
        };
      },
      { ttl: 300 } // 5 minutes
    );
  }

  /**
   * Cache service configuration
   */
  async getServiceConfig(serviceName: string) {
    return this.getOrSet(
      `config:${serviceName}`,
      async () => {
        // This would load from database
        return {
          maxOrdersPerHour: 100,
          enableNotifications: true,
          maintenanceMode: false,
        };
      },
      { ttl: 7200 } // 2 hours
    );
  }

  /**
   * Cache location data
   */
  async getLocationData(lat: number, lng: number, radius = 5000) {
    const key = `location:${lat.toFixed(4)}:${lng.toFixed(4)}:${radius}`;
    return this.getOrSet(
      key,
      async () => {
        // This would call location service
        return {
          stores: [],
          captains: [],
          zones: [],
        };
      },
      { ttl: 600 } // 10 minutes
    );
  }
}
