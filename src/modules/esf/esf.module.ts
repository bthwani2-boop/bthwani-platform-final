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
  controllers: [EsfUserController, EsfAdminController, EsfSupportController, EsfHealthController],
  providers: [
    EsfRequestRepository,
    EsfDonorProfileRepository,
    EsfChatMessageRepository,
    EsfMatchRepository,
    EsfConfigRepository,
    EsfAuditLogRepository,
    EsfRequestService,
    EsfDonorProfileService,
    EsfMatchingService,
    EsfChatService,
    EsfNotificationAdapter,
    EsfIdentityAdapter,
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
