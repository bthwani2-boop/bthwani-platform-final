import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * Push Notification Request
 */
export interface PushNotificationRequest {
  user_id: string;
  type: string;
  title?: string;
  body?: string;
  data?: Record<string, unknown>;
  priority?: 'normal' | 'high' | 'critical';
  urgent?: boolean;
  [key: string]: unknown;
}

/**
 * Push Notification Response
 */
export interface PushNotificationResponse {
  notification_id: string;
  status: 'sent' | 'pending' | 'failed';
  user_id: string;
}

/**
 * AMN Notification Adapter
 *
 * Integrates with notifications service for trip updates and SOS alerts.
 *
 * Features:
 * - Retry strategy for failed notifications
 * - Fallback to logging if service unavailable
 * - Circuit breaker pattern (simple implementation)
 * - Support for user, driver, and admin notifications
 */
@Injectable()
export class AmnNotificationAdapter {
  private readonly notificationsApiUrl: string;
  private readonly notificationsTimeout: number;
  private readonly maxRetries: number;
  private readonly retryDelayMs: number;
  private failureCount: number = 0;
  private readonly circuitBreakerThreshold: number = 5;
  private circuitOpenUntil: number = 0;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    private readonly logger: LoggerService,
  ) {
    this.notificationsApiUrl =
      this.configService.get<string>('NOTIFICATIONS_API_URL') ||
      this.configService.get<string>('NOTIFICATIONS_SERVICE_URL') ||
      'http://localhost:3002';
    this.notificationsTimeout = parseInt(
      this.configService.get<string>('NOTIFICATIONS_TIMEOUT_MS') || '5000',
      10,
    );
    this.maxRetries = 3;
    this.retryDelayMs = 1000;
  }

  /**
   * Send Trip Update
   *
   * Sends a notification to a user about trip status changes.
   */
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
      // Don't throw - notification failure shouldn't block trip updates
    }
  }

  /**
   * Send SOS Alert
   *
   * Sends critical SOS alerts to:
   * - The other party (passenger or captain)
   * - Platform admins/ops
   * - Emergency services (if configured)
   */
  async sendSOSAlert(
    tripId: string,
    location: { lat: number; lng: number; address?: string },
    triggeredBy: string,
    cityCode?: string,
  ): Promise<void> {
    try {
      // Notify the other party (passenger or captain)
      await this.sendPushNotification(triggeredBy, {
        type: 'amn_sos_triggered',
        trip_id: tripId,
        location,
        priority: 'critical',
        urgent: true,
      });

      // Notify platform admins/ops (DASH-OPS)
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

  /**
   * Send Offer Notification
   *
   * Notifies a captain about an available trip offer.
   */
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

  /**
   * Send User Notification
   *
   * Generic method to send notifications to users.
   */
  async sendUserNotification(
    userId: string,
    type: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    await this.sendPushNotification(userId, {
      type,
      ...payload,
      priority: payload.priority || 'normal',
    });
  }

  /**
   * Send Driver Notification
   *
   * Generic method to send notifications to drivers/captains.
   */
  async sendDriverNotification(
    driverId: string,
    type: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    await this.sendPushNotification(driverId, {
      type,
      ...payload,
      priority: payload.priority || 'high',
    });
  }

  /**
   * Send Admin Notification
   *
   * Generic method to send notifications to admins.
   */
  async sendAdminNotification(
    adminId: string,
    type: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    await this.sendPushNotification(adminId, {
      type,
      ...payload,
      priority: payload.priority || 'normal',
    });
  }

  /**
   * Send Push Notification (Internal)
   *
   * Core method for sending push notifications with retry and fallback.
   */
  private async sendPushNotification(
    userId: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    if (!this.notificationsApiUrl) {
      this.logger.warn('Notifications service URL not configured', { userId });
      return;
    }

    // Check circuit breaker
    if (this.isCircuitOpen()) {
      this.logger.warn('Notifications circuit breaker is open, using fallback', {
        userId,
        openUntil: new Date(this.circuitOpenUntil),
      });
      this.fallbackToLogging(userId, payload);
      return;
    }

    const requestPayload: PushNotificationRequest = {
      user_id: userId,
      ...payload,
    };

    let lastError: Error | null = null;

    // Retry logic
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const response = await firstValueFrom(
          this.httpService.post<PushNotificationResponse>(
            `${this.notificationsApiUrl}/notifications/push`,
            requestPayload,
            {
              headers: {
                'Content-Type': 'application/json',
                'X-Service-Name': 'amn',
              },
              timeout: this.notificationsTimeout,
            },
          ),
        );

        // Success - reset failure count
        this.failureCount = 0;

        if (response.data.status === 'failed') {
          this.logger.warn('Notification sent but marked as failed', {
            userId,
            notificationId: response.data.notification_id,
          });
        }

        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Increment failure count
        this.failureCount++;

        // If circuit breaker threshold reached, open circuit
        if (this.failureCount >= this.circuitBreakerThreshold) {
          this.circuitOpenUntil = Date.now() + 60000; // Open for 1 minute
          this.logger.warn('Notifications circuit breaker opened', {
            failureCount: this.failureCount,
            openUntil: new Date(this.circuitOpenUntil),
          });
        }

        // If not last attempt, wait before retry
        if (attempt < this.maxRetries) {
          await this.delay(this.retryDelayMs * (attempt + 1)); // Exponential backoff
        }
      }
    }

    // All retries failed - use fallback
    this.logger.error(
      'All notification retry attempts failed',
      lastError?.stack || String(lastError),
      {
        userId,
        attempts: this.maxRetries + 1,
      },
    );

    this.fallbackToLogging(userId, payload);
  }

  /**
   * Fallback to Logging
   *
   * When notifications service is unavailable, log the notification instead.
   */
  private fallbackToLogging(userId: string, payload: Record<string, unknown>): void {
    this.logger.warn('Notification fallback to logging', {
      userId,
      payload,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Check if Circuit Breaker is Open
   */
  private isCircuitOpen(): boolean {
    if (Date.now() < this.circuitOpenUntil) {
      return true;
    }
    // Reset if time has passed
    if (this.circuitOpenUntil > 0) {
      this.circuitOpenUntil = 0;
      this.failureCount = 0;
      this.logger.log('Notifications circuit breaker reset');
    }
    return false;
  }

  /**
   * Delay Helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Send Emergency Alert
   *
   * Sends alerts to emergency services (SMS, WhatsApp, or direct API).
   * Supports multiple channels based on contact type.
   */
  private async sendEmergencyAlert(
    contact: { type: string; value: string },
    payload: Record<string, unknown>,
  ): Promise<void> {
    try {
      const emergencyApiUrl =
        this.configService.get<string>('EMERGENCY_SERVICES_API_URL') ||
        this.configService.get<string>('NOTIFICATIONS_API_URL') ||
        'http://localhost:3002';

      const message = this.formatEmergencyMessage(payload);

      if (contact.type === 'phone' || contact.type === 'sms') {
        await this.sendSMSAlert(emergencyApiUrl, contact.value, message, payload);
      } else if (contact.type === 'whatsapp') {
        await this.sendWhatsAppAlert(emergencyApiUrl, contact.value, message, payload);
      } else if (contact.type === 'email') {
        await this.sendEmailAlert(emergencyApiUrl, contact.value, message, payload);
      } else {
        this.logger.warn('Unknown emergency contact type', {
          contact,
          payload,
        });
      }

      this.logger.log('Emergency alert sent', {
        contact,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.error(
        'Failed to send emergency alert',
        error instanceof Error ? error.stack : String(error),
        {
          contact,
          payload,
        },
      );
      // Don't throw - emergency alert failure shouldn't block SOS event
    }
  }

  /**
   * Format Emergency Message
   */
  private formatEmergencyMessage(payload: Record<string, unknown>): string {
    const tripId = payload.trip_id as string;
    const location = payload.location as { lat: number; lng: number; address?: string };
    const triggeredBy = payload.triggered_by as string;

    let message = `🚨 SOS Alert - Trip ${tripId}\n`;
    message += `Triggered by: ${triggeredBy}\n`;

    if (location) {
      message += `Location: ${location.lat}, ${location.lng}\n`;
      if (location.address) {
        message += `Address: ${location.address}\n`;
      }
    }

    message += `Time: ${new Date().toISOString()}\n`;
    message += `Action Required: Immediate response needed`;

    return message;
  }

  /**
   * Send SMS Alert
   */
  private async sendSMSAlert(
    apiUrl: string,
    phoneNumber: string,
    message: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    try {
      await firstValueFrom(
        this.httpService.post(
          `${apiUrl}/emergency/sms`,
          {
            to: phoneNumber,
            message,
            priority: 'critical',
            metadata: payload,
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'X-Service-Name': 'amn',
            },
            timeout: this.notificationsTimeout,
          },
        ),
      );
    } catch (error) {
      this.logger.error('SMS alert failed', {
        error: error instanceof Error ? error.message : String(error),
        phoneNumber,
      });
      throw error;
    }
  }

  /**
   * Send WhatsApp Alert
   */
  private async sendWhatsAppAlert(
    apiUrl: string,
    phoneNumber: string,
    message: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    try {
      await firstValueFrom(
        this.httpService.post(
          `${apiUrl}/emergency/whatsapp`,
          {
            to: phoneNumber,
            message,
            priority: 'critical',
            metadata: payload,
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'X-Service-Name': 'amn',
            },
            timeout: this.notificationsTimeout,
          },
        ),
      );
    } catch (error) {
      this.logger.error('WhatsApp alert failed', {
        error: error instanceof Error ? error.message : String(error),
        phoneNumber,
      });
      throw error;
    }
  }

  /**
   * Send Email Alert
   */
  private async sendEmailAlert(
    apiUrl: string,
    email: string,
    message: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    try {
      await firstValueFrom(
        this.httpService.post(
          `${apiUrl}/emergency/email`,
          {
            to: email,
            subject: '🚨 SOS Alert - Immediate Action Required',
            body: message,
            priority: 'critical',
            metadata: payload,
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'X-Service-Name': 'amn',
            },
            timeout: this.notificationsTimeout,
          },
        ),
      );
    } catch (error) {
      this.logger.error('Email alert failed', {
        error: error instanceof Error ? error.message : String(error),
        email,
      });
      throw error;
    }
  }

  /**
   * Get Ops Admin IDs
   *
   * Gets list of ops admin user IDs from config or admin service.
   */
  private getOpsAdminIds(cityCode?: string): string[] {
    // TODO: Get from config or admin service
    // For now, return from runtime variable
    const adminIdsEnv =
      this.configService.get<string>(
        `VAR_AMN_OPS_ADMIN_IDS_${cityCode?.toUpperCase()}`,
      ) || this.configService.get<string>('VAR_AMN_OPS_ADMIN_IDS') || '';

    if (adminIdsEnv) {
      return adminIdsEnv
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
    }
    return [];
  }

  /**
   * Get Emergency Contacts
   *
   * Gets emergency contacts from runtime variables.
   */
  private getEmergencyContacts(cityCode?: string): Array<{ type: string; value: string }> {
    // TODO: Get from VAR_AMN_SOS_EMERGENCY_CONTACTS_{CITY} runtime variable
    // Format: JSON array of {type: "phone"|"whatsapp"|"email", value: "..."}
    const contactsEnv =
      this.configService.get<string>(
        `VAR_AMN_SOS_EMERGENCY_CONTACTS_${cityCode?.toUpperCase()}`,
      ) ||
      this.configService.get<string>('VAR_AMN_SOS_EMERGENCY_CONTACTS_DEFAULT') ||
      '[]';

    try {
      return JSON.parse(contactsEnv);
    } catch {
      return [];
    }
  }
}
