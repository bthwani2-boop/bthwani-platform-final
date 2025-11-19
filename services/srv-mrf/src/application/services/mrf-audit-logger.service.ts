import { Injectable } from '@nestjs/common';
import { MrfAuditLogRepository } from '../../infrastructure/repositories/mrf-audit-log.repository';
import {
  MrfAuditLogEntity,
  MrfAuditEntityType,
  MrfAuditAction,
} from '../../infrastructure/entities/mrf-audit-log.entity';
import { Request } from 'express';
import { PiiMasker } from '../../infrastructure/utils/pii-masker.util';

interface AuditLogInput {
  entityType: MrfAuditEntityType | string;
  entityId: string;
  action: MrfAuditAction | string;
  userId?: string;
  userEmail?: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  reason?: string;
  request?: Request;
}

@Injectable()
export class MrfAuditLogger {
  constructor(private readonly auditLogRepository: MrfAuditLogRepository) {}

  async log(input: AuditLogInput): Promise<MrfAuditLogEntity> {
    const auditLog = new MrfAuditLogEntity();
    auditLog.entity_type = input.entityType as MrfAuditEntityType;
    auditLog.entity_id = input.entityId;
    auditLog.action = input.action as MrfAuditAction;
    if (input.userId) {
      auditLog.user_id = input.userId;
    }
    if (input.userEmail) {
      auditLog.user_email = input.userEmail;
    }
    if (input.oldValues) {
      const sanitized = this.sanitizeValues(input.oldValues);
      if (sanitized) {
        auditLog.old_values = sanitized;
      }
    }
    if (input.newValues) {
      const sanitized = this.sanitizeValues(input.newValues);
      if (sanitized) {
        auditLog.new_values = sanitized;
      }
    }
    if (input.reason) {
      auditLog.reason = input.reason;
    }

    if (input.request) {
      auditLog.ip_address =
        input.request.ip || (input.request.headers['x-forwarded-for'] as string) || '';
      const userAgent = input.request.headers['user-agent'];
      if (userAgent) {
        auditLog.user_agent = userAgent;
      }
      const traceId = input.request.headers['x-request-id'] as string | undefined;
      if (traceId !== undefined) {
        auditLog.trace_id = traceId;
      }
      auditLog.request_metadata = {
        method: input.request.method,
        path: input.request.path,
        query: input.request.query,
      };
    }

    return this.auditLogRepository.create(auditLog);
  }

  private sanitizeValues(values?: Record<string, unknown>): Record<string, unknown> | undefined {
    if (!values) return undefined;

    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(values)) {
      if (typeof value === 'string' && this.looksLikePhone(value)) {
        sanitized[key] = PiiMasker.maskPhone(value);
      } else if (typeof value === 'string' && this.looksLikeSecret(key)) {
        sanitized[key] = '***';
      } else if (key === 'contact_phone' && typeof value === 'string') {
        sanitized[key] = PiiMasker.maskPhone(value);
      } else if (key === 'location' && typeof value === 'object' && value !== null) {
        const location = value as { address?: string; [key: string]: unknown };
        sanitized[key] = {
          ...location,
          address: location.address ? PiiMasker.maskAddress(location.address) : location.address,
        };
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }

  private looksLikePhone(value: string): boolean {
    return /^\+?[0-9]{10,}$/.test(value);
  }

  private looksLikeSecret(key: string): boolean {
    const secretKeys = [
      'password',
      'secret',
      'token',
      'key',
      'api_key',
      'access_token',
      'encryption_key',
    ];
    return secretKeys.some((sk) => key.toLowerCase().includes(sk));
  }
}
