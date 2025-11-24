// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { AuditLogRepository as InfrastructureAuditLogRepository } from '../../infrastructure/repositories/audit-log.repository';

@Injectable()
export class AuditLogRepository extends InfrastructureAuditLogRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
