import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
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
} from '../../../services/srv-esf/src/application/services';
import {
  EsfUserController,
  EsfAdminController,
  EsfSupportController,
  EsfHealthController,
} from '../../../services/srv-esf/src/interfaces/controllers';

@Module({
  imports: [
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
