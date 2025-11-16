import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import {
  TripEntity,
  QuoteEntity,
  AmnOfferEntity,
  CaptainAvailabilityEntity,
  PricingProfileEntity,
  SosEventEntity,
  ZoneEntity,
} from '../../../services/srv-amn/src/infrastructure/entities';
import {
  TripRepository,
  QuoteRepository,
  OfferRepository,
  CaptainAvailabilityRepository,
  PricingProfileRepository,
  SosEventRepository,
  ZoneRepository,
} from '../../../services/srv-amn/src/infrastructure/repositories';
import {
  PassengerCommandService,
  CaptainCommandService,
  PricingEngineService,
  TripMatchingService,
  TripLifecycleManagerService,
  SosHandlerService,
} from '../../../services/srv-amn/src/application/services';
import { AmnPassengerController, AmnCaptainController } from '../../../services/srv-amn/src/interfaces/controllers';
import { AmnWalletAdapter } from './adapters/wallet.adapter';
import { AmnMapsAdapter } from './adapters/maps.adapter';
import { AmnNotificationAdapter } from './adapters/notifications.adapter';
import { AmnAuditLoggerAdapter } from './adapters/audit-logger.adapter';

/**
 * AMN Module (Safe Taxi)
 *
 * Bridge module for NestJS compatibility.
 * Actual implementation is in services/srv-amn/src/**
 *
 * Service Code: SRV-AMN-01
 */
@Module({
  imports: [
    MikroOrmModule.forFeature([
      TripEntity,
      QuoteEntity,
      AmnOfferEntity,
      CaptainAvailabilityEntity,
      PricingProfileEntity,
      SosEventEntity,
      ZoneEntity,
    ]),
  ],
  controllers: [AmnPassengerController, AmnCaptainController],
  providers: [
    // Repositories
    TripRepository,
    QuoteRepository,
    OfferRepository,
    CaptainAvailabilityRepository,
    PricingProfileRepository,
    SosEventRepository,
    ZoneRepository,
    // Services
    PassengerCommandService,
    CaptainCommandService,
    PricingEngineService,
    TripMatchingService,
    TripLifecycleManagerService,
    SosHandlerService,
    // Adapters
    AmnWalletAdapter,
    AmnMapsAdapter,
    AmnNotificationAdapter,
    AmnAuditLoggerAdapter,
  ],
  exports: [
    PassengerCommandService,
    CaptainCommandService,
    PricingEngineService,
    TripMatchingService,
    TripLifecycleManagerService,
    SosHandlerService,
  ],
})
export class AmnModule {}

