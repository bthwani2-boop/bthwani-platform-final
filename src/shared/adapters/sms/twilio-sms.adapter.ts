import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@core/services/logger.service';
import { BaseSmsAdapter, SmsMessage, SmsResponse } from './base-sms.adapter';

/**
 * Twilio SMS Adapter
 *
 * Twilio SMS adapter implementation.
 * Can be extended to support other SMS providers.
 */
@Injectable()
export class TwilioSmsAdapter extends BaseSmsAdapter {
  private readonly twilioAccountSid: string;
  private readonly twilioAuthToken: string;
  private readonly twilioFrom: string;

  constructor(logger: LoggerService, configService: ConfigService) {
    super(logger, configService);
    this.twilioAccountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID', '');
    this.twilioAuthToken = this.configService.get<string>('TWILIO_AUTH_TOKEN', '');
    this.twilioFrom = this.configService.get<string>('TWILIO_FROM', '');
  }

  async sendSms(message: SmsMessage): Promise<SmsResponse> {
    this.logger.log('Sending SMS via Twilio', {
      to: Array.isArray(message.to) ? message.to.join(',') : message.to,
    });

    try {
      // TODO: Implement actual Twilio SMS sending logic
      // For now, this is a placeholder that logs the SMS
      this.logger.log('SMS sent (placeholder)', {
        to: message.to,
        message: message.message.substring(0, 50) + '...',
      });

      return {
        messageId: `twilio-${Date.now()}`,
        status: 'sent',
      };
    } catch (error) {
      this.logger.error(
        'Failed to send SMS via Twilio ' +
          JSON.stringify({
            error: error instanceof Error ? error.message : String(error),
            to: message.to,
          }),
      );
      throw error;
    }
  }
}
