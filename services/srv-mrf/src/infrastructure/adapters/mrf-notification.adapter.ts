import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { LoggerService } from '@core/services/logger.service';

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
 * MRF Notification Adapter
 *
 * Integrates with notifications service for MRF events:
 * - Report created
 * - Report status changed
 * - Match found
 * - Match accepted/declined
 * - Claim created/approved/rejected
 * - New message
 *
 * Features:
 * - Retry strategy for failed notifications
 * - Fallback to logging if service unavailable
 * - Circuit breaker pattern (simple implementation)
 */
@Injectable()
export class MrfNotificationAdapter {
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
   * Notify Report Created
   *
   * Notifies when a new report (lost or found) is created.
   */
  async notifyReportCreated(
    reporterId: string,
    reportId: string,
    reportType: 'lost' | 'found',
  ): Promise<void> {
    try {
      await this.sendPushNotification(reporterId, {
        type: 'mrf_report_created',
        report_id: reportId,
        report_type: reportType,
        title: reportType === 'lost' ? 'تم إنشاء تقرير مفقود' : 'تم إنشاء تقرير وجد',
        body:
          reportType === 'lost'
            ? 'تم إنشاء تقريرك عن العنصر المفقود بنجاح'
            : 'تم إنشاء تقريرك عن العنصر الذي وجدته بنجاح',
        priority: 'normal',
      });

      this.logger.log('Report created notification sent', {
        reporterId,
        reportId,
        reportType,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send report created notification',
        error instanceof Error ? error.stack : String(error),
        {
          reporterId,
          reportId,
        },
      );
    }
  }

  /**
   * Notify Status Change
   *
   * Notifies when a report status changes.
   */
  async notifyStatusChange(
    reporterId: string,
    reportId: string,
    oldStatus: string,
    newStatus: string,
  ): Promise<void> {
    try {
      await this.sendPushNotification(reporterId, {
        type: 'mrf_status_changed',
        report_id: reportId,
        old_status: oldStatus,
        new_status: newStatus,
        title: 'تم تحديث حالة التقرير',
        body: `تم تحديث حالة تقريرك من ${oldStatus} إلى ${newStatus}`,
        priority: 'normal',
      });

      this.logger.log('Status change notification sent', {
        reporterId,
        reportId,
        oldStatus,
        newStatus,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send status change notification',
        error instanceof Error ? error.stack : String(error),
        {
          reporterId,
          reportId,
        },
      );
    }
  }

  /**
   * Notify Match Found
   *
   * Notifies when a match is found (equivalent to notifyMatchCreated).
   */
  async notifyMatchFound(
    lostReporterId: string,
    foundReporterId: string,
    matchId: string,
    reportId: string,
  ): Promise<void> {
    await this.notifyMatchCreated(lostReporterId, foundReporterId, matchId, reportId);
  }

  /**
   * Notify Match Created
   *
   * Notifies both parties when a match is created.
   */
  async notifyMatchCreated(
    lostReporterId: string,
    foundReporterId: string,
    matchId: string,
    reportId: string,
  ): Promise<void> {
    try {
      // Notify lost reporter
      await this.sendPushNotification(lostReporterId, {
        type: 'mrf_match_created',
        match_id: matchId,
        report_id: reportId,
        title: 'تم العثور على تطابق',
        body: 'تم العثور على تقرير قد يطابق العنصر المفقود',
        priority: 'high',
      });

      // Notify found reporter
      await this.sendPushNotification(foundReporterId, {
        type: 'mrf_match_created',
        match_id: matchId,
        report_id: reportId,
        title: 'تم العثور على تطابق',
        body: 'تم العثور على تقرير مفقود قد يطابق العنصر الذي وجدته',
        priority: 'high',
      });

      this.logger.log('Match notifications sent', {
        matchId,
        lostReporterId,
        foundReporterId,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send match notifications',
        error instanceof Error ? error.stack : String(error),
        {
          matchId,
        },
      );
    }
  }

  /**
   * Notify Match Accepted
   */
  async notifyMatchAccepted(
    otherPartyId: string,
    matchId: string,
    reportId: string,
  ): Promise<void> {
    try {
      await this.sendPushNotification(otherPartyId, {
        type: 'mrf_match_accepted',
        match_id: matchId,
        report_id: reportId,
        title: 'تم قبول التطابق',
        body: 'تم قبول التطابق من الطرف الآخر',
        priority: 'high',
      });

      this.logger.log('Match accepted notification sent', {
        matchId,
        otherPartyId,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send match accepted notification',
        error instanceof Error ? error.stack : String(error),
        {
          matchId,
        },
      );
    }
  }

  /**
   * Notify Match Declined
   */
  async notifyMatchDeclined(
    otherPartyId: string,
    matchId: string,
    reportId: string,
  ): Promise<void> {
    try {
      await this.sendPushNotification(otherPartyId, {
        type: 'mrf_match_declined',
        match_id: matchId,
        report_id: reportId,
        title: 'تم رفض التطابق',
        body: 'تم رفض التطابق من الطرف الآخر',
        priority: 'normal',
      });

      this.logger.log('Match declined notification sent', {
        matchId,
        otherPartyId,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send match declined notification',
        error instanceof Error ? error.stack : String(error),
        {
          matchId,
        },
      );
    }
  }

  /**
   * Notify Claim Created
   */
  async notifyClaimCreated(
    otherPartyId: string,
    claimId: string,
    matchId: string,
  ): Promise<void> {
    try {
      await this.sendPushNotification(otherPartyId, {
        type: 'mrf_claim_created',
        claim_id: claimId,
        match_id: matchId,
        title: 'تم إنشاء مطالبة',
        body: 'تم إنشاء مطالبة لاستعادة العنصر',
        priority: 'high',
      });

      this.logger.log('Claim created notification sent', {
        claimId,
        matchId,
        otherPartyId,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send claim created notification',
        error instanceof Error ? error.stack : String(error),
        {
          claimId,
        },
      );
    }
  }

  /**
   * Notify Claim Approved
   */
  async notifyClaimApproved(
    claimantId: string,
    claimId: string,
    matchId: string,
  ): Promise<void> {
    try {
      await this.sendPushNotification(claimantId, {
        type: 'mrf_claim_approved',
        claim_id: claimId,
        match_id: matchId,
        title: 'تم الموافقة على المطالبة',
        body: 'تم الموافقة على مطالبتك لاستعادة العنصر',
        priority: 'high',
      });

      this.logger.log('Claim approved notification sent', {
        claimId,
        matchId,
        claimantId,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send claim approved notification',
        error instanceof Error ? error.stack : String(error),
        {
          claimId,
        },
      );
    }
  }

  /**
   * Notify Claim Rejected
   */
  async notifyClaimRejected(
    claimantId: string,
    claimId: string,
    matchId: string,
    reason?: string,
  ): Promise<void> {
    try {
      await this.sendPushNotification(claimantId, {
        type: 'mrf_claim_rejected',
        claim_id: claimId,
        match_id: matchId,
        title: 'تم رفض المطالبة',
        body: reason ? `تم رفض مطالبتك: ${reason}` : 'تم رفض مطالبتك لاستعادة العنصر',
        priority: 'normal',
      });

      this.logger.log('Claim rejected notification sent', {
        claimId,
        matchId,
        claimantId,
        reason,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send claim rejected notification',
        error instanceof Error ? error.stack : String(error),
        {
          claimId,
        },
      );
    }
  }

  /**
   * Notify New Message
   */
  async notifyNewMessage(
    recipientId: string,
    matchId: string,
    messageId: string,
  ): Promise<void> {
    try {
      await this.sendPushNotification(recipientId, {
        type: 'mrf_message',
        match_id: matchId,
        message_id: messageId,
        title: 'رسالة جديدة',
        body: 'لديك رسالة جديدة في محادثة معروف',
        priority: 'normal',
      });

      this.logger.log('New message notification sent', {
        matchId,
        messageId,
        recipientId,
      });
    } catch (error) {
      this.logger.error(
        'Failed to send new message notification',
        error instanceof Error ? error.stack : String(error),
        {
          matchId,
        },
      );
    }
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
                'X-Service-Name': 'mrf',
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
}
