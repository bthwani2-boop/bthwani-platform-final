import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * AMN Notification Adapter
 *
 * Integrates with notifications service for trip updates and SOS alerts
 */
@Injectable()
export class AmnNotificationAdapter {
  constructor(private readonly logger: LoggerService) {}

  async sendTripUpdate(
    userId: string,
    tripId: string,
    status: string,
    message: string,
  ): Promise<void> {
    this.logger.log('Send trip update notification', {
      userId,
      tripId,
      status,
      message,
    });

    // TODO: Integrate with notifications service
  }

  async sendSOSAlert(
    tripId: string,
    location: { lat: number; lng: number },
    triggeredBy: string,
  ): Promise<void> {
    this.logger.log('Send SOS alert', {
      tripId,
      location,
      triggeredBy,
    });

    // TODO: Integrate with notifications service
    // TODO: Notify emergency services
    // TODO: Notify platform admins
  }

  async sendOfferNotification(
    captainId: string,
    tripId: string,
    fareYer: number,
  ): Promise<void> {
    this.logger.log('Send offer notification', {
      captainId,
      tripId,
      fareYer,
    });

    // TODO: Integrate with notifications service
  }
}

