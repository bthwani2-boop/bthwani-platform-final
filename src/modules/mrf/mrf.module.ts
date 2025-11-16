import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import {
  ReportEntity,
  MatchEntity,
  ClaimEntity,
  ChatMessageEntity,
} from '../../../services/srv-mrf/src/infrastructure/entities';
import {
  ReportRepository,
  MatchRepository,
  ClaimRepository,
  ChatMessageRepository,
} from '../../../services/srv-mrf/src/infrastructure/repositories';
import {
  ReportCommandService,
  ReportQueryService,
  MatchingService,
  MatchCommandService,
  ClaimService,
  ChatService,
} from '../../../services/srv-mrf/src/application/services';
import {
  MrfUserController,
  MrfAdminController,
  MrfSupportController,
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
    MikroOrmModule.forFeature([ReportEntity, MatchEntity, ClaimEntity, ChatMessageEntity]),
  ],
  controllers: [MrfUserController, MrfAdminController, MrfSupportController],
  providers: [
    // Repositories
    ReportRepository,
    MatchRepository,
    ClaimRepository,
    ChatMessageRepository,
    // Services
    ReportCommandService,
    ReportQueryService,
    MatchingService,
    MatchCommandService,
    ClaimService,
    ChatService,
  ],
  exports: [
    ReportQueryService,
    MatchingService,
    ClaimService,
    ChatService,
  ],
})
export class MrfModule {}

