import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { CategoryEntity, ChatMessageEntity, PricingProfileEntity, ProviderEntity, RequestEntity, SndAuditLogEntity, SndConfigEntity } from './infrastructure/entities';

// Infrastructure repositories
import { CategoryRepository, ChatMessageRepository, PricingProfileRepository, ProviderRepository, RequestRepository, SndAuditLogRepository, SndConfigRepository } from './infrastructure/repositories';

// Application services
import { AuditLoggerService, ChatService, CompletionService, MetricsCollectorService, PricingEngineService, ProviderService, RequestCommandService, RequestQueryService, RoutingEngineService } from './application/services';

// Controllers
import { SndAdminController, SndProviderController, SndSupportController, SndUserController } from './interfaces/controllers';

// Jobs
import { SndScheduledJobsService } from './application/jobs/snd-scheduled-jobs.service';

// Config
import { sndConfig } from './config/snd.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [sndConfig],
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
      entities: [CategoryEntity, ChatMessageEntity, PricingProfileEntity, ProviderEntity, RequestEntity, SndAuditLogEntity, SndConfigEntity],
      dbName: process.env.DB_NAME || 'bthwani_snd',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    }),
  ],

  controllers: [
    // User endpoints
    SndUserController,

    // Provider endpoints
    SndProviderController,

    // Admin and support
    SndAdminController,
    SndSupportController,
  ],

  providers: [
    // Application services
    AuditLoggerService,
    ChatService,
    CompletionService,
    MetricsCollectorService,
    PricingEngineService,
    ProviderService,
    RequestCommandService,
    RequestQueryService,
    RoutingEngineService,

    // Background jobs
    SndScheduledJobsService,

    // Infrastructure repositories
    CategoryRepository,
    ChatMessageRepository,
    PricingProfileRepository,
    ProviderRepository,
    RequestRepository,
    SndAuditLogRepository,
    SndConfigRepository,
  ],

  exports: [
    // Export services for other modules
    RequestCommandService,
    RequestQueryService,
    PricingEngineService,
    RoutingEngineService,
    ProviderService,
    ChatService,
    CompletionService,
    AuditLoggerService,
    MetricsCollectorService,

    // Export repositories for other modules
    RequestRepository,
    ProviderRepository,
    CategoryRepository,
    PricingProfileRepository,
    ChatMessageRepository,
    SndAuditLogRepository,
    SndConfigRepository,
  ],
})
export class AppModule {}
