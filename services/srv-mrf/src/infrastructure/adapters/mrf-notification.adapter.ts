import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../../../core/services/logger.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MrfNotificationAdapter {
  constructor(
    private readonly logger: LoggerService,
    private readonly configService: ConfigService,
  ) {}

  async notifyMatchCreated(
    lostReporterId: string,
    foundReporterId: string,
    matchId: string,
    reportId: string,
  ): Promise<void> {
    // Notify lost reporter
    await this.sendPushNotification(lostReporterId, {
      type: 'mrf_match_created',
      match_id: matchId,
      report_id: reportId,
      title: 'تم العثور على تطابق',
      body: 'تم العثور على تقرير قد يطابق العنصر المفقود',
    });

    // Notify found reporter
    await this.sendPushNotification(foundReporterId, {
      type: 'mrf_match_created',
      match_id: matchId,
      report_id: reportId,
      title: 'تم العثور على تطابق',
      body: 'تم العثور على تقرير مفقود قد يطابق العنصر الذي وجدته',
    });

    this.logger.log('Match notifications sent', {
      matchId,
      lostReporterId,
      foundReporterId,
    });
  }

  async notifyMatchAccepted(
    otherPartyId: string,
    matchId: string,
    reportId: string,
  ): Promise<void> {
    await this.sendPushNotification(otherPartyId, {
      type: 'mrf_match_accepted',
      match_id: matchId,
      report_id: reportId,
      title: 'تم قبول التطابق',
      body: 'تم قبول التطابق من الطرف الآخر',
    });

    this.logger.log('Match accepted notification sent', {
      matchId,
      otherPartyId,
    });
  }

  async notifyMatchDeclined(
    otherPartyId: string,
    matchId: string,
    reportId: string,
  ): Promise<void> {
    await this.sendPushNotification(otherPartyId, {
      type: 'mrf_match_declined',
      match_id: matchId,
      report_id: reportId,
      title: 'تم رفض التطابق',
      body: 'تم رفض التطابق من الطرف الآخر',
    });

    this.logger.log('Match declined notification sent', {
      matchId,
      otherPartyId,
    });
  }

  async notifyClaimCreated(
    otherPartyId: string,
    claimId: string,
    matchId: string,
  ): Promise<void> {
    await this.sendPushNotification(otherPartyId, {
      type: 'mrf_claim_created',
      claim_id: claimId,
      match_id: matchId,
      title: 'تم إنشاء مطالبة',
      body: 'تم إنشاء مطالبة لاستعادة العنصر',
    });

    this.logger.log('Claim created notification sent', {
      claimId,
      matchId,
      otherPartyId,
    });
  }

  async notifyClaimApproved(
    claimantId: string,
    claimId: string,
    matchId: string,
  ): Promise<void> {
    await this.sendPushNotification(claimantId, {
      type: 'mrf_claim_approved',
      claim_id: claimId,
      match_id: matchId,
      title: 'تم الموافقة على المطالبة',
      body: 'تم الموافقة على مطالبتك لاستعادة العنصر',
    });

    this.logger.log('Claim approved notification sent', {
      claimId,
      matchId,
      claimantId,
    });
  }

  async notifyClaimRejected(
    claimantId: string,
    claimId: string,
    matchId: string,
    reason?: string,
  ): Promise<void> {
    await this.sendPushNotification(claimantId, {
      type: 'mrf_claim_rejected',
      claim_id: claimId,
      match_id: matchId,
      title: 'تم رفض المطالبة',
      body: reason ? `تم رفض مطالبتك: ${reason}` : 'تم رفض مطالبتك لاستعادة العنصر',
    });

    this.logger.log('Claim rejected notification sent', {
      claimId,
      matchId,
      claimantId,
      reason,
    });
  }

  async notifyNewMessage(
    recipientId: string,
    matchId: string,
    messageId: string,
  ): Promise<void> {
    await this.sendPushNotification(recipientId, {
      type: 'mrf_message',
      match_id: matchId,
      message_id: messageId,
      title: 'رسالة جديدة',
      body: 'لديك رسالة جديدة في محادثة معروف',
    });

    this.logger.log('New message notification sent', {
      matchId,
      messageId,
      recipientId,
    });
  }

  private async sendPushNotification(
    userId: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const notificationsUrl = this.configService.get<string>('NOTIFICATIONS_SERVICE_URL');
    if (!notificationsUrl) {
      this.logger.warn('Notifications service URL not configured', { userId });
      return;
    }

    try {
      const response = await fetch(`${notificationsUrl}/notifications/push`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Service-Name': 'mrf',
        },
        body: JSON.stringify({
          user_id: userId,
          ...payload,
        }),
      });

      if (!response.ok) {
        this.logger.error('Failed to send notification', {
          userId,
          status: response.status,
          statusText: response.statusText,
        });
      }
    } catch (error) {
      this.logger.error('Error sending notification', {
        error: error instanceof Error ? error.message : String(error),
        userId,
      });
    }
  }
}

