import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ScheduleModule } from '@nestjs/schedule';
import {
  OfferEntity,
  BookingEntity,
  BookingChatMessageEntity,
  BookingAmendmentEntity,
  ArbConfigEntity,
  ArbAuditLogEntity,
} from '../../../services/srv-arb/src/infrastructure/entities';
import {
  OfferRepository,
  BookingRepository,
  BookingChatMessageRepository,
  BookingAmendmentRepository,
  ArbConfigRepository,
  ArbAuditLogRepository,
} from '../../../services/srv-arb/src/infrastructure/repositories';
import {
  OfferService,
  BookingCommandService,
  BookingQueryService,
  BookingAmendmentService,
  EscrowEngineService,
  ArbChatService,
  ArbMetricsCollectorService,
  ArbAuditLogger,
} from '../../../services/srv-arb/src/application/services';
import { ArbScheduledJobsService } from '../../../services/srv-arb/src/application/jobs/arb-scheduled-jobs.service';
import {
  ArbOffersController,
  ArbBookingsController,
  ArbPartnerBookingsController,
  ArbAmendmentsController,
  ArbChatController,
  ArbChatAuditController,
  ArbAdminController,
  ArbSupportController,
} from '../../../services/srv-arb/src/interfaces/controllers';
import {
  ArbWalletAdapter,
  ArbIdentityAdapter,
  ArbNotificationAdapter,
} from '../../../services/srv-arb/src/infrastructure/adapters';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    MikroOrmModule.forFeature([
      OfferEntity,
      BookingEntity,
      BookingChatMessageEntity,
      BookingAmendmentEntity,
      ArbConfigEntity,
      ArbAuditLogEntity,
    ]),
  ],
  controllers: [
    ArbOffersController,
    ArbBookingsController,
    ArbPartnerBookingsController,
    ArbAmendmentsController,
    ArbChatController,
    ArbChatAuditController,
    ArbAdminController,
    ArbSupportController,
  ],
  providers: [
    OfferRepository,
    BookingRepository,
    BookingChatMessageRepository,
    BookingAmendmentRepository,
    ArbConfigRepository,
    ArbAuditLogRepository,
    OfferService,
    BookingCommandService,
    BookingQueryService,
    BookingAmendmentService,
    EscrowEngineService,
    ArbChatService,
    ArbMetricsCollectorService,
    ArbAuditLogger,
    ArbWalletAdapter,
    ArbIdentityAdapter,
    ArbNotificationAdapter,
    ArbScheduledJobsService,
  ],
  exports: [
    OfferService,
    BookingCommandService,
    BookingQueryService,
    EscrowEngineService,
    ArbChatService,
    ArbMetricsCollectorService,
  ],
})
export class ArbModule {}
