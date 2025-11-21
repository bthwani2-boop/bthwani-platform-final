import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import {
  ReportEntity,
  MatchEntity,
  ClaimEntity,
  ChatMessageEntity,
  MrfAuditLogEntity,
} from '../../../services/srv-mrf/src/infrastructure/entities';
import {
  ReportRepository,
  MatchRepository,
  ClaimRepository,
  ChatMessageRepository,
  MrfAuditLogRepository,
} from '../../../services/srv-mrf/src/infrastructure/repositories';
import {
  ReportCommandService,
  ReportQueryService,
  MatchingService,
  MatchCommandService,
  ClaimService,
  ChatService,
  MrfAuditLogger,
} from '../../../services/srv-mrf/src/application/services';
import { MrfNotificationAdapter } from '../../../services/srv-mrf/src/infrastructure/adapters/mrf-notification.adapter';
import {
  MrfUserController,
  MrfAdminController,
  MrfSupportController,
  MrfHealthController,
} from '../../../services/srv-mrf/src/interfaces/controllers';

/**
 * MRF Module (Lost & Found)
 *
 * Bridge module for NestJS compatibility.
 * Actual implementation is in services/srv-mrf/src/**
 *
 * Service Code: SRV-MRF-01
 */
@Module({
  imports: [
    MikroOrmModule.forFeature([
      ReportEntity,
      MatchEntity,
      ClaimEntity,
      ChatMessageEntity,
      MrfAuditLogEntity,
    ]),
  ],
  controllers: [MrfUserController, MrfAdminController, MrfSupportController, MrfHealthController],
  providers: [
    // Repositories
    ReportRepository,
    MatchRepository,
    ClaimRepository,
    ChatMessageRepository,
    MrfAuditLogRepository,
    // Adapters
    MrfNotificationAdapter,
    // Services
    ReportCommandService,
    ReportQueryService,
    MatchingService,
    MatchCommandService,
    ClaimService,
    ChatService,
    MrfAuditLogger,
  ],
  exports: [ReportQueryService, MatchingService, ClaimService, ChatService],
})
export class MrfModule {}
