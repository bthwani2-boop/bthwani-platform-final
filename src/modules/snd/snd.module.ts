import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ScheduleModule } from '@nestjs/schedule';

import {
  SndRequestEntity,
  SndCategoryEntity,
  SndChatMessageEntity,
  SndConfigEntity,
  SndAuditLogEntity,
  SndProviderEntity,
} from '../../../services/srv-snd/src/infrastructure/entities';

import {
  SndRequestRepository,
  SndCategoryRepository,
  SndChatMessageRepository,
  SndConfigRepository,
  SndAuditLogRepository,
  SndProviderRepository,
} from '../../../services/srv-snd/src/infrastructure/repositories';

import {
  SndRequestCommandService,
  SndRequestQueryService,
  RoutingEngineService,
  SndChatService,
  SndAuditLogger,
  SndMetricsCollectorService,
  SndProviderService,
  SndCompletionService,
} from '../../../services/srv-snd/src/application/services';
import { SndScheduledJobsService } from '../../../services/srv-snd/src/application/jobs/snd-scheduled-jobs.service';

import { SndNotificationAdapter, SndIdentityAdapter } from './adapters';

import {
  SndUserController,
  SndAdminController,
  SndSupportController,
  SndProviderController,
} from '../../../services/srv-snd/src/interfaces/controllers';

/**
 * SND Module (سند)
 *
 * Service for specialized services only (instant help requests migrated to DSH Thwani):
 * - Request creation (specialized only)
 * - Routing engine (specialized provider/manual queue)
 * - Chat service with phone masking
 * - External payment processing (no in-app collection)
 * - Admin/Support dashboards
 * - Audit logging
 *
 * Service Code: SRV-SND-01
 */
@Module({
  imports: [
    ScheduleModule.forRoot(),
    MikroOrmModule.forFeature([
      SndRequestEntity,
      SndCategoryEntity,
      SndChatMessageEntity,
      SndConfigEntity,
      SndAuditLogEntity,
      SndProviderEntity,
    ]),
  ],
  controllers: [
    SndUserController,
    SndAdminController,
    SndSupportController,
    SndProviderController,
  ],
  providers: [
    // Repositories
    SndRequestRepository,
    SndCategoryRepository,
    SndChatMessageRepository,
    SndConfigRepository,
    SndAuditLogRepository,
    SndProviderRepository,
    // Services
    SndRequestCommandService,
    SndRequestQueryService,
    RoutingEngineService,
    SndChatService,
    SndAuditLogger,
    SndMetricsCollectorService,
    SndProviderService,
    SndCompletionService,
    // Scheduled Jobs
    SndScheduledJobsService,
    // Adapters
    SndNotificationAdapter,
    SndIdentityAdapter,
  ],
  exports: [SndRequestQueryService, SndMetricsCollectorService],
})
export class SndModule {}
