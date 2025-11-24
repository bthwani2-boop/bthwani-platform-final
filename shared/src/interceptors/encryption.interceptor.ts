import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { EncryptionService } from '../services/encryption.service';
import { safeLogger } from '../logging/safeLogger';

@Injectable()
export class EncryptionInterceptor implements NestInterceptor {
  constructor(private readonly encryptionService: EncryptionService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const correlationId = request.correlationId || require('crypto').randomUUID();

    // Encrypt sensitive fields in request
    this.encryptRequestFields(request, correlationId);

    return next.handle().pipe(
      map(async (data) => {
        // Encrypt sensitive fields in response
        return await this.encryptResponseFields(data, context, correlationId);
      })
    );
  }

  private encryptRequestFields(request: any, correlationId: string): void {
    try {
      const serviceCode = this.getServiceCode(request);

      if (request.body && typeof request.body === 'object') {
        this.processObjectFields(request.body, serviceCode, 'request_body', correlationId);
      }

      if (request.query && typeof request.query === 'object') {
        this.processObjectFields(request.query, serviceCode, 'request_query', correlationId);
      }
    } catch (error) {
      safeLogger.error('Failed to encrypt request fields', error, {
        correlation_id: correlationId,
        service: 'ENCRYPTION_INTERCEPTOR'
      });
    }
  }

  private async encryptResponseFields(data: any, context: ExecutionContext, correlationId: string): Promise<any> {
    try {
      const serviceCode = this.getServiceCode(context.switchToHttp().getRequest());

      if (data && typeof data === 'object') {
        return await this.processObjectFieldsAsync(data, serviceCode, 'response_body', correlationId);
      }

      return data;
    } catch (error) {
      safeLogger.error('Failed to encrypt response fields', error, {
        correlation_id: correlationId,
        service: 'ENCRYPTION_INTERCEPTOR'
      });
      return data;
    }
  }

  private processObjectFields(obj: any, serviceCode: string, context: string, correlationId: string): void {
    if (!obj || typeof obj !== 'object') return;

    for (const [key, value] of Object.entries(obj)) {
      if (this.isSensitiveField(key, value)) {
        // Encrypt synchronously for requests (before processing)
        try {
          const encrypted = this.encryptionService.encryptField(serviceCode, context, key, value);
          if (encrypted !== value) { // Only update if encryption occurred
            obj[key] = encrypted;
          }
        } catch (error) {
          safeLogger.warn('Failed to encrypt field in request', {
            correlation_id: correlationId,
            service: 'ENCRYPTION_INTERCEPTOR'
          }, {
            field: key,
            service_code: serviceCode,
            context
          });
        }
      } else if (typeof value === 'object' && value !== null) {
        // Recursively process nested objects
        this.processObjectFields(value, serviceCode, `${context}.${key}`, correlationId);
      }
    }
  }

  private async processObjectFieldsAsync(obj: any, serviceCode: string, context: string, correlationId: string): Promise<any> {
    if (!obj || typeof obj !== 'object') return obj;

    const result = Array.isArray(obj) ? [] : {};

    for (const [key, value] of Object.entries(obj)) {
      if (this.isSensitiveField(key, value)) {
        try {
          result[key] = await this.encryptionService.encryptField(serviceCode, context, key, value);
        } catch (error) {
          safeLogger.warn('Failed to encrypt field in response', {
            correlation_id: correlationId,
            service: 'ENCRYPTION_INTERCEPTOR'
          }, {
            field: key,
            service_code: serviceCode,
            context
          });
          result[key] = value; // Keep original on error
        }
      } else if (typeof value === 'object' && value !== null) {
        // Recursively process nested objects
        result[key] = await this.processObjectFieldsAsync(value, serviceCode, `${context}.${key}`, correlationId);
      } else {
        result[key] = value;
      }
    }

    return result;
  }

  private isSensitiveField(fieldName: string, value: any): boolean {
    if (!value || typeof value !== 'string') return false;

    const sensitiveFields = [
      'message', 'content', 'chat_message', 'description',
      'notes', 'comments', 'personal_info', 'medical_details',
      'location', 'address', 'phone', 'email'
    ];

    return sensitiveFields.some(sensitive =>
      fieldName.toLowerCase().includes(sensitive) ||
      fieldName.toLowerCase() === sensitive
    );
  }

  private getServiceCode(request: any): string {
    // Extract service code from URL or headers
    const url = request.url || '';
    const pathSegments = url.split('/').filter(segment => segment);

    // Try to determine service from path
    if (pathSegments[0] === 'api' && pathSegments[1]) {
      return pathSegments[1].toLowerCase();
    }

    // Fallback to header or default
    return request.headers['x-service-code'] || 'unknown';
  }
}
