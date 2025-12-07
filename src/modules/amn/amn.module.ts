import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import {
  TripEntity,
  QuoteEntity,
  AmnOfferEntity,
  CaptainAvailabilityEntity,
  PricingProfileEntity,
  SosEventEntity,
  ZoneEntity,
  NegotiationSessionEntity,
} from '../../../services/srv-amn/src/infrastructure/entities';
import {
  TripRepository,
  QuoteRepository,
  OfferRepository,
  CaptainAvailabilityRepository,
  PricingProfileRepository,
  SosEventRepository,
  ZoneRepository,
  NegotiationSessionRepository,
} from '../../../services/srv-amn/src/infrastructure/repositories';
import {
  PassengerCommandService,
  CaptainCommandService,
  PricingEngineService,
  TripMatchingService,
  TripLifecycleManagerService,
  SosHandlerService,
  FamilyMahramValidatorService,
  NegotiationService,
} from '../../../services/srv-amn/src/application/services';
import { RuntimeVariablesService } from '../../shared/services/runtime-variables.service';
import { CaptainIdentityAdapter } from '../captain/adapters/captain-identity.adapter';
import { FemaleCaptainGuard } from '../../../services/srv-amn/src/core/guards/female-captain.guard';
import { RegionRestrictionGuard } from '../../../services/srv-amn/src/core/guards/region-restriction.guard';
import {
  AmnPassengerController,
  AmnCaptainController,
  AmnDriverController,
} from '../../../services/srv-amn/src/interfaces/controllers';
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
    HttpModule,
    MikroOrmModule.forFeature([
      TripEntity,
      QuoteEntity,
      AmnOfferEntity,
      CaptainAvailabilityEntity,
      PricingProfileEntity,
      SosEventEntity,
      ZoneEntity,
      NegotiationSessionEntity,
    ]),
  ],
  controllers: [AmnPassengerController, AmnCaptainController, AmnDriverController],
  providers: [
    // Repositories
    TripRepository,
    QuoteRepository,
    OfferRepository,
    CaptainAvailabilityRepository,
    PricingProfileRepository,
    SosEventRepository,
    ZoneRepository,
    NegotiationSessionRepository,
    // Services
    PassengerCommandService,
    CaptainCommandService,
    PricingEngineService,
    TripMatchingService,
    TripLifecycleManagerService,
    SosHandlerService,
    FamilyMahramValidatorService,
    NegotiationService,
    // Shared Services
    RuntimeVariablesService,
    // Adapters
    AmnWalletAdapter,
    AmnMapsAdapter,
    AmnNotificationAdapter,
    AmnAuditLoggerAdapter,
    CaptainIdentityAdapter,
    // Guards
    FemaleCaptainGuard,
    RegionRestrictionGuard,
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
