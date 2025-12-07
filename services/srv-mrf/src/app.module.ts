import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { ChatMessageEntity, ClaimEntity, MatchEntity, MrfAuditLogEntity, ReportEntity } from './infrastructure/entities';

// Infrastructure repositories
import { ChatMessageRepository, ClaimRepository, MatchRepository, MrfAuditLogRepository, ReportRepository } from './infrastructure/repositories';

// Application services
import { ChatService, ClaimService, MatchCommandService, MatchingService, ReportCommandService, ReportQueryService } from './application/services';
import { MrfAuditLogger } from './application/services/mrf-audit-logger.service';

// Controllers
import { MrfAdminController, MrfHealthController, MrfSupportController, MrfUserController } from './interfaces/controllers';

// Interceptors
import { PiiMaskInterceptor } from './interfaces/interceptors/pii-mask.interceptor';

// Adapters
import { MrfNotificationAdapter } from './infrastructure/adapters/mrf-notification.adapter';

// Config
import { MRF_CONFIG } from './config/mrf.config';

@Module({
  imports: [
    // HTTP client for external APIs
    HttpModule,

    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [() => MRF_CONFIG],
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
    MikroOrmModule.forRootAsync({
      useFactory: () => ({
        entities: [ChatMessageEntity, ClaimEntity, MatchEntity, MrfAuditLogEntity, ReportEntity],
        dbName: process.env.DB_NAME || 'mrf_dev',
        type: 'postgresql' as const,
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        migrations: {
          path: './../../../infra/migrations',
          glob: '*Mrf*.ts',
        },
      }),
    }),
  ],

  controllers: [
    // User endpoints
    MrfUserController,

    // Admin and support
    MrfAdminController,
    MrfSupportController,
    MrfHealthController,
  ],

  providers: [
    // Application services
    ChatService,
    ClaimService,
    MatchCommandService,
    MatchingService,
    MrfAuditLogger,
    ReportCommandService,
    ReportQueryService,

    // Interceptors
    PiiMaskInterceptor,

    // Adapters
    MrfNotificationAdapter,

    // Infrastructure repositories
    ChatMessageRepository,
    ClaimRepository,
    MatchRepository,
    MrfAuditLogRepository,
    ReportRepository,
  ],

  exports: [
    // Export services for other modules
    MatchingService,
    ReportQueryService,
    ClaimService,
    ChatService,
    MatchCommandService,
    ReportCommandService,
    MrfAuditLogger,

    // Export repositories for other modules
    ReportRepository,
    MatchRepository,
    ClaimRepository,
    ChatMessageRepository,
    MrfAuditLogRepository,
  ],
})
export class AppModule {}
