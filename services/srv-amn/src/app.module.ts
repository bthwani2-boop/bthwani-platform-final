import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { CaptainAvailabilityEntity, NegotiationSessionEntity, OfferEntity, PricingProfileEntity, QuoteEntity, SosEventEntity, TripEntity, ZoneEntity } from './infrastructure/entities';

// Infrastructure repositories
import { CaptainAvailabilityRepository, NegotiationSessionRepository, OfferRepository, PricingProfileRepository, QuoteRepository, SosEventRepository, TripRepository, ZoneRepository } from './infrastructure/repositories';

// Application services
import { CaptainCommandService, FamilyMahramValidatorService, NegotiationService, PassengerCommandService, PricingEngineService, SosHandlerService, TripLifecycleManagerService, TripMatchingService } from './application/services';

// Controllers
import { AmnCaptainController, AmnDriverController, AmnPassengerController } from './interfaces/controllers';

// Guards
import { FemaleCaptainGuard, RegionRestrictionGuard } from './core/guards';

// Adapters
import { AmnMapsAdapter } from '@modules/amn/adapters/maps.adapter';
import { AmnWalletAdapter } from '@modules/amn/adapters/wallet.adapter';
import { AmnNotificationAdapter } from '@modules/amn/adapters/notifications.adapter';

// Monitoring
import { IntegrationMonitoringService } from './application/services/integration-monitoring.service';

// Config
import { amnConfig } from './config/amn.config';

@Module({
  imports: [
    // HTTP client for external APIs
    HttpModule,

    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [amnConfig],
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 3,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 20,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 100,
      },
    ]),

    // Database entities
    MikroOrmModule.forRoot({
      entities: [CaptainAvailabilityEntity, NegotiationSessionEntity, OfferEntity, PricingProfileEntity, QuoteEntity, SosEventEntity, TripEntity, ZoneEntity],
      dbName: process.env.DB_NAME || 'bthwani_amn',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    }),
  ],

  controllers: [
    // Passenger endpoints
    AmnPassengerController,

    // Captain/Driver endpoints
    AmnCaptainController,
    AmnDriverController,
  ],

  providers: [
    // Application services
    CaptainCommandService,
    FamilyMahramValidatorService,
    NegotiationService,
    PassengerCommandService,
    PricingEngineService,
    SosHandlerService,
    TripLifecycleManagerService,
    TripMatchingService,

    // Guards
    FemaleCaptainGuard,
    RegionRestrictionGuard,

    // Infrastructure repositories
    CaptainAvailabilityRepository,
    NegotiationSessionRepository,
    OfferRepository,
    PricingProfileRepository,
    QuoteRepository,
    SosEventRepository,
    TripRepository,
    ZoneRepository,

    // Adapters
    AmnMapsAdapter,
    AmnWalletAdapter,
    AmnNotificationAdapter,

    // Monitoring
    IntegrationMonitoringService,
  ],

  exports: [
    // Export services for other modules
    CaptainCommandService,
    PassengerCommandService,
    PricingEngineService,
    TripLifecycleManagerService,
    TripMatchingService,
    SosHandlerService,
    NegotiationService,
    FamilyMahramValidatorService,

    // Export repositories for other modules
    TripRepository,
    CaptainAvailabilityRepository,
    PricingProfileRepository,
    ZoneRepository,
    OfferRepository,
    NegotiationSessionRepository,
    QuoteRepository,
    SosEventRepository,
  ],
})
export class AppModule {}
