import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@core/services/logger.service';

export interface EmailMessage {
  to: string | string[];
  subject: string;
  body: string;
  html?: string;
  from?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
}

export interface EmailResponse {
  messageId: string;
  status: 'sent' | 'failed';
  error?: string;
}

/**
 * Base Email Adapter
 *
 * Abstract base class for email service adapters.
 * Implementations should extend this class and provide provider-specific logic.
 */
@Injectable()
export abstract class BaseEmailAdapter {
  protected readonly logger: LoggerService;
  protected readonly configService: ConfigService;

  constructor(
    logger: LoggerService,
    configService: ConfigService,
  ) {
    this.logger = logger;
    this.configService = configService;
  }

  /**
   * Send email
   */
  abstract sendEmail(message: EmailMessage): Promise<EmailResponse>;

  /**
   * Send bulk emails
   */
  async sendBulkEmails(messages: EmailMessage[]): Promise<EmailResponse[]> {
    const results: EmailResponse[] = [];
    for (const message of messages) {
      try {
        const result = await this.sendEmail(message);
        results.push(result);
      } catch (error) {
        results.push({
          messageId: '',
          status: 'failed',
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
    return results;
  }

  /**
   * Validate email address
   */
  protected validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

