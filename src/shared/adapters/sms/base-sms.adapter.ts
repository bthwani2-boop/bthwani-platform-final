import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@core/services/logger.service';

export interface SmsMessage {
  to: string | string[];
  message: string;
  from?: string;
}

export interface SmsResponse {
  messageId: string;
  status: 'sent' | 'failed';
  error?: string;
}

/**
 * Base SMS Adapter
 *
 * Abstract base class for SMS service adapters.
 * Implementations should extend this class and provide provider-specific logic.
 */
@Injectable()
export abstract class BaseSmsAdapter {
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
   * Send SMS
   */
  abstract sendSms(message: SmsMessage): Promise<SmsResponse>;

  /**
   * Send bulk SMS
   */
  async sendBulkSms(messages: SmsMessage[]): Promise<SmsResponse[]> {
    const results: SmsResponse[] = [];
    for (const message of messages) {
      try {
        const result = await this.sendSms(message);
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
   * Validate phone number
   */
  protected validatePhoneNumber(phone: string): boolean {
    // Basic validation - can be enhanced based on requirements
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  }
}

