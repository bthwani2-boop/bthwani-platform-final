import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ScheduleModule } from '@nestjs/schedule';
import {
  EsfRequestEntity,
  EsfDonorProfileEntity,
  EsfChatMessageEntity,
  EsfMatchEntity,
  EsfConfigEntity,
  EsfAuditLogEntity,
} from '../../../services/srv-esf/src/infrastructure/entities';
import {
  EsfRequestRepository,
  EsfDonorProfileRepository,
  EsfChatMessageRepository,
  EsfMatchRepository,
  EsfConfigRepository,
  EsfAuditLogRepository,
} from '../../../services/srv-esf/src/infrastructure/repositories';
import {
  EsfRequestService,
  EsfDonorProfileService,
  EsfMatchingService,
  EsfChatService,
  EsfNotificationAdapter,
  EsfIdentityAdapter,
  EsfMetricsCollector,
  EsfAuditLogger,
  EsfExpiryService,
} from '../../../services/srv-esf/src/application/services';
import {
  EsfUserController,
  EsfAdminController,
  EsfSupportController,
  EsfHealthController,
} from '../../../services/srv-esf/src/interfaces/controllers';

/**
 * ESF Module (اسعِفني)
 *
 * Emergency blood donation matching service for the BThwani platform.
 *
 * Service Code: SRV-ESF-01
 * Version: 1.2.0
 * Status: READY - 100% OpenAPI Parity
 *
 * OpenAPI Specification: oas/services/esf/openapi.yaml
 * Total Endpoints: 16 (1 system + 10 user + 5 admin + 3 support)
 *
 * Controllers:
 * - EsfHealthController: /esf/health (SYSTEM tag)
 * - EsfUserController: /esf/* (APP-USER tag)
 * - EsfAdminController: /esf/admin/* (DASH-ADMIN tag)
 * - EsfSupportController: /esf/support/* (DASH-SUPPORT tag)
 */
@Module({
  imports: [
    ScheduleModule.forRoot(),
    MikroOrmModule.forFeature([
      EsfRequestEntity,
      EsfDonorProfileEntity,
      EsfChatMessageEntity,
      EsfMatchEntity,
      EsfConfigEntity,
      EsfAuditLogEntity,
    ]),
  ],
  controllers: [
    EsfHealthController, // System endpoints (SYSTEM tag)
    EsfUserController, // User-facing endpoints (APP-USER tag)
    EsfAdminController, // Admin dashboard endpoints (DASH-ADMIN tag)
    EsfSupportController, // Support console endpoints (DASH-SUPPORT tag)
  ],
  providers: [
    // Repositories
    EsfRequestRepository,
    EsfDonorProfileRepository,
    EsfChatMessageRepository,
    EsfMatchRepository,
    EsfConfigRepository,
    EsfAuditLogRepository,
    // Services
    EsfRequestService,
    EsfDonorProfileService,
    EsfMatchingService,
    EsfChatService,
    // Adapters
    EsfNotificationAdapter,
    EsfIdentityAdapter,
    // Utilities
    EsfMetricsCollector,
    EsfAuditLogger,
    EsfExpiryService,
  ],
  exports: [
    EsfRequestService,
    EsfDonorProfileService,
    EsfMatchingService,
    EsfChatService,
    EsfMetricsCollector,
  ],
})
export class EsfModule {}
