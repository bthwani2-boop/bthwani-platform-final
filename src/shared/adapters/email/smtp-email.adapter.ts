import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@core/services/logger.service';
import { BaseEmailAdapter, EmailMessage, EmailResponse } from './base-email.adapter';

/**
 * SMTP Email Adapter
 *
 * Basic SMTP email adapter implementation.
 * Can be extended to support specific SMTP providers (SendGrid, Mailgun, etc.)
 */
@Injectable()
export class SmtpEmailAdapter extends BaseEmailAdapter {
  private readonly smtpHost: string;
  private readonly smtpPort: number;
  private readonly smtpUser: string;
  private readonly smtpPassword: string;
  private readonly smtpFrom: string;

  constructor(logger: LoggerService, configService: ConfigService) {
    super(logger, configService);
    this.smtpHost = this.configService.get<string>('SMTP_HOST', 'localhost');
    this.smtpPort = this.configService.get<number>('SMTP_PORT', 587);
    this.smtpUser = this.configService.get<string>('SMTP_USER', '');
    this.smtpPassword = this.configService.get<string>('SMTP_PASSWORD', '');
    this.smtpFrom = this.configService.get<string>('SMTP_FROM', 'noreply@bthwani.com');
  }

  async sendEmail(message: EmailMessage): Promise<EmailResponse> {
    this.logger.log('Sending email via SMTP', {
      to: Array.isArray(message.to) ? message.to.join(',') : message.to,
      subject: message.subject,
    });

    try {
      // TODO: Implement actual SMTP sending logic
      // For now, this is a placeholder that logs the email
      this.logger.log('Email sent (placeholder)', {
        to: message.to,
        subject: message.subject,
      });

      return {
        messageId: `smtp-${Date.now()}`,
        status: 'sent',
      };
    } catch (error) {
      this.logger.error(
        'Failed to send email via SMTP ' +
          JSON.stringify({
            error: error instanceof Error ? error.message : String(error),
            to: message.to,
          }),
      );
      throw error;
    }
  }
}
