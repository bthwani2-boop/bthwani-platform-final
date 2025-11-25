import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { ArbAuditLogEntity, ArbConfigEntity, BookingAmendmentEntity, BookingChatMessageEntity, BookingEntity, OfferEntity } from './infrastructure/entities';

// Infrastructure repositories
import { ArbAuditLogRepository, ArbConfigRepository, BookingAmendmentRepository, BookingChatMessageRepository, BookingRepository, OfferRepository } from './infrastructure/repositories';

// Application services
import { AuditLoggerService, BookingAmendmentService, BookingCommandService, BookingQueryService, ChatService, EscrowEngineService, MetricsCollectorService, OfferService } from './application/services';

// Controllers
import { ArbAdminController, ArbAmendmentsController, ArbBookingsController, ArbChatController, ArbOffersController, ArbSupportController } from './interfaces/controllers';

// Jobs
import { ArbScheduledJobsService } from './application/jobs/arb-scheduled-jobs.service';

// Config
import { arbConfig } from './config/arb.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [arbConfig],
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

    // Scheduling for background jobs
    ScheduleModule.forRoot(),

    // Database entities
    MikroOrmModule.forRoot({
      entities: [ArbAuditLogEntity, ArbConfigEntity, BookingAmendmentEntity, BookingChatMessageEntity, BookingEntity, OfferEntity],
      dbName: process.env.DB_NAME || 'bthwani_arb',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    }),
  ],

  controllers: [
    // Booking management
    ArbBookingsController,
    ArbAmendmentsController,

    // Communication
    ArbChatController,

    // Offers and marketplace
    ArbOffersController,

    // Admin and support
    ArbAdminController,
    ArbSupportController,
  ],

  providers: [
    // Application services
    AuditLoggerService,
    BookingAmendmentService,
    BookingCommandService,
    BookingQueryService,
    ChatService,
    EscrowEngineService,
    MetricsCollectorService,
    OfferService,

    // Background jobs
    ArbScheduledJobsService,

    // Infrastructure repositories
    ArbAuditLogRepository,
    ArbConfigRepository,
    BookingAmendmentRepository,
    BookingChatMessageRepository,
    BookingRepository,
    OfferRepository,
  ],

  exports: [
    // Export services for other modules
    BookingCommandService,
    BookingQueryService,
    EscrowEngineService,
    ChatService,
    OfferService,
    BookingAmendmentService,
    AuditLoggerService,
    MetricsCollectorService,

    // Export repositories for other modules
    BookingRepository,
    OfferRepository,
    BookingAmendmentRepository,
    BookingChatMessageRepository,
    ArbAuditLogRepository,
    ArbConfigRepository,
  ],
})
export class AppModule {}
