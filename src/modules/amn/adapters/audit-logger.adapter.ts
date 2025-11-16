import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * AMN Audit Logger Adapter
 *
 * Logs audit events for AMN service operations
 */
@Injectable()
export class AmnAuditLoggerAdapter {
  constructor(private readonly logger: LoggerService) {}

  async logEvent(
    eventType: string,
    tripId: string,
    userId: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    this.logger.log('AMN audit event', {
      eventType,
      tripId,
      userId,
      metadata,
    });

    // TODO: Store in audit log repository/table
  }

  async logSOSEvent(
    sosId: string,
    tripId: string,
    triggeredBy: string,
    location?: { lat: number; lng: number },
  ): Promise<void> {
    this.logger.log('AMN SOS audit event', {
      sosId,
      tripId,
      triggeredBy,
      location,
    });

    // TODO: Store in audit log repository/table
  }
}

