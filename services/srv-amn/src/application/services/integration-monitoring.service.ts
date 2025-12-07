/**
 * Integration Monitoring Service
 *
 * Tracks integration calls (Maps, Wallet, Notifications) for observability:
 * - Success/failure rates
 * - Response times
 * - Circuit breaker state
 * - Error rates
 */

import { Injectable } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';

export interface IntegrationMetric {
  adapter: 'maps' | 'wallet' | 'notifications';
  operation: string;
  success: boolean;
  duration: number;
  errorType?: string;
  timestamp: Date;
}

@Injectable()
export class IntegrationMonitoringService {
  private metrics: IntegrationMetric[] = [];
  private readonly maxMetrics = 10000; // Keep last 10k metrics

  constructor(private readonly logger: LoggerService) {}

  /**
   * Record Integration Call
   */
  recordCall(
    adapter: 'maps' | 'wallet' | 'notifications',
    operation: string,
    success: boolean,
    duration: number,
    errorType?: string,
  ): void {
    const metric: IntegrationMetric = {
      adapter,
      operation,
      success,
      duration,
      errorType,
      timestamp: new Date(),
    };

    this.metrics.push(metric);

    // Keep only last maxMetrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }

    // Log slow operations (>1s)
    if (duration > 1000) {
      this.logger.warn(`Slow integration call detected`, {
        adapter,
        operation,
        duration,
      });
    }

    // Log failures
    if (!success) {
      this.logger.error(`Integration call failed`, {
        adapter,
        operation,
        errorType,
        duration,
      });
    }
  }

  /**
   * Get Metrics Summary
   */
  getMetricsSummary(): {
    maps: {
      total: number;
      success: number;
      failure: number;
      successRate: number;
      avgDuration: number;
      errorTypes: Record<string, number>;
    };
    wallet: {
      total: number;
      success: number;
      failure: number;
      successRate: number;
      avgDuration: number;
      errorTypes: Record<string, number>;
    };
    notifications: {
      total: number;
      success: number;
      failure: number;
      successRate: number;
      avgDuration: number;
      errorTypes: Record<string, number>;
    };
  } {
    const mapsMetrics = this.metrics.filter((m) => m.adapter === 'maps');
    const walletMetrics = this.metrics.filter((m) => m.adapter === 'wallet');
    const notificationsMetrics = this.metrics.filter((m) => m.adapter === 'notifications');

    return {
      maps: this.calculateAdapterSummary(mapsMetrics),
      wallet: this.calculateAdapterSummary(walletMetrics),
      notifications: this.calculateAdapterSummary(notificationsMetrics),
    };
  }

  /**
   * Calculate Adapter Summary
   */
  private calculateAdapterSummary(metrics: IntegrationMetric[]): {
    total: number;
    success: number;
    failure: number;
    successRate: number;
    avgDuration: number;
    errorTypes: Record<string, number>;
  } {
    if (metrics.length === 0) {
      return {
        total: 0,
        success: 0,
        failure: 0,
        successRate: 0,
        avgDuration: 0,
        errorTypes: {},
      };
    }

    const total = metrics.length;
    const success = metrics.filter((m) => m.success).length;
    const failure = total - success;
    const successRate = (success / total) * 100;
    const avgDuration =
      metrics.reduce((sum, m) => sum + m.duration, 0) / total;

    const errorTypes: Record<string, number> = {};
    metrics
      .filter((m) => !m.success && m.errorType)
      .forEach((m) => {
        errorTypes[m.errorType!] = (errorTypes[m.errorType!] || 0) + 1;
      });

    return {
      total,
      success,
      failure,
      successRate: Math.round(successRate * 100) / 100,
      avgDuration: Math.round(avgDuration * 100) / 100,
      errorTypes,
    };
  }

  /**
   * Get Health Status
   */
  getHealthStatus(): {
    maps: 'healthy' | 'degraded' | 'unhealthy';
    wallet: 'healthy' | 'degraded' | 'unhealthy';
    notifications: 'healthy' | 'degraded' | 'unhealthy';
  } {
    const summary = this.getMetricsSummary();
    const recentMetrics = this.metrics.filter(
      (m) => Date.now() - m.timestamp.getTime() < 5 * 60 * 1000, // Last 5 minutes
    );

    const mapsRecent = recentMetrics.filter((m) => m.adapter === 'maps');
    const walletRecent = recentMetrics.filter((m) => m.adapter === 'wallet');
    const notificationsRecent = recentMetrics.filter((m) => m.adapter === 'notifications');

    return {
      maps: this.calculateHealth(mapsRecent, summary.maps),
      wallet: this.calculateHealth(walletRecent, summary.wallet),
      notifications: this.calculateHealth(notificationsRecent, summary.notifications),
    };
  }

  /**
   * Calculate Health Status
   */
  private calculateHealth(
    recentMetrics: IntegrationMetric[],
    summary: { successRate: number; avgDuration: number },
  ): 'healthy' | 'degraded' | 'unhealthy' {
    if (recentMetrics.length === 0) {
      return 'healthy'; // No recent calls
    }

    const recentSuccessRate =
      (recentMetrics.filter((m) => m.success).length / recentMetrics.length) * 100;

    // Unhealthy: < 50% success rate or avg duration > 5s
    if (recentSuccessRate < 50 || summary.avgDuration > 5000) {
      return 'unhealthy';
    }

    // Degraded: < 80% success rate or avg duration > 2s
    if (recentSuccessRate < 80 || summary.avgDuration > 2000) {
      return 'degraded';
    }

    return 'healthy';
  }

  /**
   * Clear Metrics
   */
  clearMetrics(): void {
    this.metrics = [];
    this.logger.log('Integration metrics cleared');
  }
}
