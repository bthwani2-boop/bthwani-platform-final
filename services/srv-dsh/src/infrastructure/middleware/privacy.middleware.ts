import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class PrivacyMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Mask sensitive data in request body
    if (req.body) {
      req.body = this.maskSensitiveData(req.body);
    }

    // Mask sensitive data in query parameters
    if (req.query) {
      req.query = this.maskSensitiveData(req.query);
    }

    // Store original response.json to intercept response data
    const originalJson = res.json;
    res.json = (data: any) => {
      const maskedData = this.maskSensitiveData(data);
      return originalJson.call(res, maskedData);
    };

    next();
  }

  private maskSensitiveData(data: any): any {
    if (!data || typeof data !== 'object') {
      return data;
    }

    if (Array.isArray(data)) {
      return data.map(item => this.maskSensitiveData(item));
    }

    const masked = { ...data };

    // Sensitive fields to mask
    const sensitiveFields = [
      'password',
      'token',
      'secret',
      'key',
      'cvv',
      'pin',
      'ssn',
      'social_security',
      'bank_account',
      'iban',
      'swift',
      'card_number',
      'expiry_date',
      'phone_number',
      'email', // Only mask if not needed for business logic
    ];

    // Mask PII fields
    const piiFields = [
      'full_name',
      'first_name',
      'last_name',
      'address',
      'city',
      'postal_code',
      'date_of_birth',
      'national_id',
      'passport_number',
    ];

    // Apply masking
    sensitiveFields.forEach(field => {
      if (masked[field]) {
        masked[field] = this.maskValue(masked[field]);
      }
    });

    // Apply PII masking (partial masking)
    piiFields.forEach(field => {
      if (masked[field]) {
        masked[field] = this.maskPIIValue(masked[field]);
      }
    });

    // Recursively mask nested objects
    Object.keys(masked).forEach(key => {
      if (typeof masked[key] === 'object' && masked[key] !== null) {
        masked[key] = this.maskSensitiveData(masked[key]);
      }
    });

    return masked;
  }

  private maskValue(value: any): string {
    if (typeof value !== 'string') {
      return '***MASKED***';
    }

    if (value.length <= 4) {
      return '*'.repeat(value.length);
    }

    // Show first 2 and last 2 characters
    return value.substring(0, 2) + '*'.repeat(value.length - 4) + value.substring(value.length - 2);
  }

  private maskPIIValue(value: any): string {
    if (typeof value !== 'string') {
      return value;
    }

    if (value.length <= 2) {
      return value;
    }

    // Show first character and mask the rest
    return value.substring(0, 1) + '*'.repeat(value.length - 1);
  }
}
