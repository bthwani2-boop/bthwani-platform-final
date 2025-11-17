/**
 * PII Masking Utilities for MRF Service
 *
 * Provides functions to mask sensitive personally identifiable information (PII)
 * in logs, responses, and other outputs to comply with privacy policies.
 */

export class PiiMasker {
  /**
   * Mask phone number
   * Format: first 2 digits + *** + last 2 digits
   * Example: 771234567 -> 77***67
   */
  static maskPhone(phone?: string | null): string {
    if (!phone || phone.length < 4) {
      return '***';
    }
    return `${phone.substring(0, 2)}***${phone.substring(phone.length - 2)}`;
  }

  /**
   * Mask address (keeps city/district, masks street address)
   */
  static maskAddress(address?: string | null): string {
    if (!address) {
      return '***';
    }
    // Keep first 3 characters, mask the rest
    if (address.length <= 3) {
      return '***';
    }
    return `${address.substring(0, 3)}***`;
  }

  /**
   * Mask email address
   * Format: first 2 chars + *** + @domain
   */
  static maskEmail(email?: string | null): string {
    if (!email || !email.includes('@')) {
      return '***';
    }
    const [localPart, domain] = email.split('@');
    if (localPart.length < 2) {
      return `***@${domain}`;
    }
    return `${localPart.substring(0, 2)}***@${domain}`;
  }

  /**
   * Extract and mask links from text
   * Returns array of masked URLs
   */
  static extractAndMaskLinks(text: string): string[] {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const matches = text.match(urlRegex);
    if (!matches) {
      return [];
    }
    return matches.map((url) => {
      try {
        const urlObj = new URL(url);
        return `${urlObj.protocol}//${urlObj.hostname}***`;
      } catch {
        return '***';
      }
    });
  }

  /**
   * Mask sensitive fields in an object
   */
  static maskObject<T extends Record<string, unknown>>(
    obj: T,
    fieldsToMask: string[],
  ): Partial<T> {
    const masked: Partial<T> = { ...obj };
    for (const field of fieldsToMask) {
      if (field in masked && typeof masked[field] === 'string') {
        if (field.includes('phone')) {
          masked[field] = this.maskPhone(masked[field] as string) as T[Extract<keyof T, string>];
        } else if (field.includes('email')) {
          masked[field] = this.maskEmail(masked[field] as string) as T[Extract<keyof T, string>];
        } else if (field.includes('address')) {
          masked[field] = this.maskAddress(masked[field] as string) as T[Extract<keyof T, string>];
        } else {
          masked[field] = '***' as T[Extract<keyof T, string>];
        }
      }
    }
    return masked;
  }

  /**
   * Mask report for logging (masks contact_phone and location.address)
   */
  static maskReportForLog(report: {
    id?: string;
    user_id?: string;
    contact_phone?: string;
    location?: { address?: string; city?: string; district?: string };
    [key: string]: unknown;
  }): Record<string, unknown> {
    const masked: Record<string, unknown> = {
      id: report.id,
      user_id: report.user_id,
      type: report.type,
      status: report.status,
    };

    if (report.contact_phone) {
      masked.contact_phone = this.maskPhone(report.contact_phone);
    }

    if (report.location) {
      masked.location = {
        ...report.location,
        address: report.location.address ? this.maskAddress(report.location.address) : undefined,
      };
    }

    return masked;
  }
}

