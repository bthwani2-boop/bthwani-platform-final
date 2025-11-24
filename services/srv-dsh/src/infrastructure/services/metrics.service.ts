import { Injectable } from '@nestjs/common';
import { LoggerService } from '../core/services/logger.service';

export interface PerformanceMetrics {
  operation: string;
  duration: number;
  success: boolean;
  errorType?: string;
  metadata?: Record<string, any>;
}

export interface DatabaseMetrics {
  operation: string;
  table: string;
  duration: number;
  rowsAffected?: number;
  error?: string;
}

export interface CacheMetrics {
  operation: 'hit' | 'miss' | 'set' | 'delete';
  key: string;
  duration?: number;
  hitRate?: number;
}

@Injectable()
export class MetricsService {
  private performanceMetrics: PerformanceMetrics[] = [];
  private databaseMetrics: DatabaseMetrics[] = [];
  private cacheMetrics: CacheMetrics[] = [];

  constructor(private readonly logger: LoggerService) {}

  // Performance metrics
  recordPerformanceMetric(metrics: PerformanceMetrics): void {
    this.performanceMetrics.push(metrics);

    // Log slow operations (>100ms)
    if (metrics.duration > 100) {
      this.logger.warn(`Slow operation detected: ${metrics.operation}`, {
        duration: metrics.duration,
        success: metrics.success,
        metadata: metrics.metadata,
      });
    }

    // Keep only last 1000 metrics to prevent memory issues
    if (this.performanceMetrics.length > 1000) {
      this.performanceMetrics = this.performanceMetrics.slice(-500);
    }
  }

  // Database metrics
  recordDatabaseMetric(metrics: DatabaseMetrics): void {
    this.databaseMetrics.push(metrics);

    // Log slow database operations (>50ms)
    if (metrics.duration > 50) {
      this.logger.warn(`Slow database operation: ${metrics.operation}`, {
        table: metrics.table,
        duration: metrics.duration,
        rowsAffected: metrics.rowsAffected,
      });
    }

    // Keep only last 1000 metrics
    if (this.databaseMetrics.length > 1000) {
      this.databaseMetrics = this.databaseMetrics.slice(-500);
    }
  }

  // Cache metrics
  recordCacheMetric(metrics: CacheMetrics): void {
    this.cacheMetrics.push(metrics);

    // Keep only last 1000 metrics
    if (this.cacheMetrics.length > 1000) {
      this.cacheMetrics = this.cacheMetrics.slice(-500);
    }
  }

  // Get metrics summary
  getMetricsSummary() {
    const performanceSummary = this.calculatePerformanceSummary();
    const databaseSummary = this.calculateDatabaseSummary();
    const cacheSummary = this.calculateCacheSummary();

    return {
      performance: performanceSummary,
      database: databaseSummary,
      cache: cacheSummary,
      timestamp: new Date().toISOString(),
    };
  }

  private calculatePerformanceSummary() {
    if (this.performanceMetrics.length === 0) {
      return { total: 0, avgDuration: 0, successRate: 0, slowOperations: 0 };
    }

    const total = this.performanceMetrics.length;
    const avgDuration = this.performanceMetrics.reduce((sum, m) => sum + m.duration, 0) / total;
    const successful = this.performanceMetrics.filter(m => m.success).length;
    const successRate = (successful / total) * 100;
    const slowOperations = this.performanceMetrics.filter(m => m.duration > 100).length;

    return {
      total,
      avgDuration: Math.round(avgDuration * 100) / 100,
      successRate: Math.round(successRate * 100) / 100,
      slowOperations,
    };
  }

  private calculateDatabaseSummary() {
    if (this.databaseMetrics.length === 0) {
      return { total: 0, avgDuration: 0, slowOperations: 0 };
    }

    const total = this.databaseMetrics.length;
    const avgDuration = this.databaseMetrics.reduce((sum, m) => sum + m.duration, 0) / total;
    const slowOperations = this.databaseMetrics.filter(m => m.duration > 50).length;

    return {
      total,
      avgDuration: Math.round(avgDuration * 100) / 100,
      slowOperations,
    };
  }

  private calculateCacheSummary() {
    if (this.cacheMetrics.length === 0) {
      return { total: 0, hitRate: 0 };
    }

    const total = this.cacheMetrics.length;
    const hits = this.cacheMetrics.filter(m => m.operation === 'hit').length;
    const hitRate = total > 0 ? (hits / total) * 100 : 0;

    return {
      total,
      hitRate: Math.round(hitRate * 100) / 100,
    };
  }

  // Performance decorator
  static measurePerformance(operation: string) {
    return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
      const method = descriptor.value;

      descriptor.value = async function (...args: any[]) {
        const startTime = Date.now();
        let success = true;
        let errorType: string | undefined;

        try {
          const result = await method.apply(this, args);
          return result;
        } catch (error) {
          success = false;
          errorType = error.constructor.name;
          throw error;
        } finally {
          const duration = Date.now() - startTime;

          if (this.metricsService) {
            this.metricsService.recordPerformanceMetric({
              operation,
              duration,
              success,
              errorType,
            });
          }
        }
      };

      return descriptor;
    };
  }
}
