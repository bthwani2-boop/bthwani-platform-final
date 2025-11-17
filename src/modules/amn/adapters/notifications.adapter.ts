import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * AMN Notification Adapter
 *
 * Integrates with notifications service for trip updates and SOS alerts
 */
@Injectable()
export class AmnNotificationAdapter {
  private readonly notificationsApiUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.notificationsApiUrl =
      this.configService.get<string>('NOTIFICATIONS_API_URL') ||
      this.configService.get<string>('NOTIFICATIONS_SERVICE_URL') ||
      'http://localhost:3002';
  }

  async sendTripUpdate(
    userId: string,
    tripId: string,
    status: string,
    message: string,
  ): Promise<void> {
    try {
      await this.sendPushNotification(userId, {
        type: 'amn_trip_update',
        trip_id: tripId,
        status,
        message,
        priority: 'normal',
      });

      this.logger.log('Trip update notification sent', {
        userId,
        tripId,
        status,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send trip update notification',
        error instanceof Error ? error.stack : String(error),
        {
          userId,
          tripId,
        },
      );
    }
  }

  async sendSOSAlert(
    tripId: string,
    location: { lat: number; lng: number; address?: string },
    triggeredBy: string,
    cityCode?: string,
  ): Promise<void> {
    try {
      // Notify the other party (passenger or captain)
      // The trip will be fetched to determine who to notify
      await this.sendPushNotification(triggeredBy, {
        type: 'amn_sos_triggered',
        trip_id: tripId,
        location,
        priority: 'critical',
        urgent: true,
      });

      // Notify platform admins/ops (DASH-OPS)
      // TODO: Get ops admin user IDs from config or admin service
      const opsAdminIds = this.getOpsAdminIds(cityCode);
      for (const adminId of opsAdminIds) {
        await this.sendPushNotification(adminId, {
          type: 'amn_sos_admin_alert',
          trip_id: tripId,
          location,
          triggered_by: triggeredBy,
          city_code: cityCode,
          priority: 'critical',
          urgent: true,
        });
      }

      // Notify emergency services (if configured per city)
      // TODO: Get emergency contacts from VAR_AMN_SOS_EMERGENCY_CONTACTS_{CITY}
      const emergencyContacts = this.getEmergencyContacts(cityCode);
      for (const contact of emergencyContacts) {
        await this.sendEmergencyAlert(contact, {
          trip_id: tripId,
          location,
          triggered_by: triggeredBy,
          city_code: cityCode,
        });
      }

      this.logger.log('SOS alert sent', {
        tripId,
        triggeredBy,
        cityCode,
        opsAdminsCount: opsAdminIds.length,
        emergencyContactsCount: emergencyContacts.length,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send SOS alert',
        error instanceof Error ? error.stack : String(error),
        {
          tripId,
          triggeredBy,
        },
      );
      // Don't throw - SOS event is already created, notification failure shouldn't block
    }
  }

  async sendOfferNotification(
    captainId: string,
    tripId: string,
    fareYer: number,
  ): Promise<void> {
    try {
      await this.sendPushNotification(captainId, {
        type: 'amn_offer_available',
        trip_id: tripId,
        fare_yer: fareYer,
        priority: 'high',
      });

      this.logger.log('Offer notification sent', {
        captainId,
        tripId,
        fareYer,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send offer notification',
        error instanceof Error ? error.stack : String(error),
        {
          captainId,
          tripId,
        },
      );
    }
  }

  private async sendPushNotification(
    userId: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    if (!this.notificationsApiUrl) {
      this.logger.warn('Notifications service URL not configured', { userId });
      return;
    }

    try {
      const response = await fetch(`${this.notificationsApiUrl}/notifications/push`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Service-Name': 'amn',
        },
        body: JSON.stringify({
          user_id: userId,
          ...payload,
        }),
      });

      if (!response.ok) {
        this.logger.error(
          'Failed to send push notification',
          undefined,
          {
            userId,
            status: response.status,
            statusText: response.statusText,
          },
        );
      }
    } catch (error) {
      this.logger.error(
        'Error sending push notification',
        error instanceof Error ? error.stack : String(error),
        {
          userId,
        },
      );
    }
  }

  private async sendEmergencyAlert(
    contact: { type: string; value: string },
    payload: Record<string, unknown>,
  ): Promise<void> {
    // TODO: Integrate with emergency services API (SMS, WhatsApp, or direct API)
    // For now, log the alert
    this.logger.warn('Emergency alert (not yet integrated)', {
      contact,
      payload,
    });
  }

  private getOpsAdminIds(cityCode?: string): string[] {
    // TODO: Get from config or admin service
    // For now, return empty array - will be configured per city
    const adminIdsEnv = process.env.VAR_AMN_OPS_ADMIN_IDS || '';
    if (adminIdsEnv) {
      return adminIdsEnv.split(',').map((id) => id.trim()).filter(Boolean);
    }
    return [];
  }

  private getEmergencyContacts(cityCode?: string): Array<{ type: string; value: string }> {
    // TODO: Get from VAR_AMN_SOS_EMERGENCY_CONTACTS_{CITY} runtime variable
    // Format: JSON array of {type: "phone"|"whatsapp"|"email", value: "..."}
    const contactsEnv = process.env[`VAR_AMN_SOS_EMERGENCY_CONTACTS_${cityCode?.toUpperCase()}`] ||
      process.env.VAR_AMN_SOS_EMERGENCY_CONTACTS_DEFAULT ||
      '[]';
    
    try {
      return JSON.parse(contactsEnv);
    } catch {
      return [];
    }
  }
}

