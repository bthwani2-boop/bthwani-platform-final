import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { ChatMessageEntity, ClaimEntity, MatchEntity, MrfAuditLogEntity, ReportEntity } from './infrastructure/entities';

// Infrastructure repositories
import { ChatMessageRepository, ClaimRepository, MatchRepository, MrfAuditLogRepository, ReportRepository } from './infrastructure/repositories';

// Application services
import { ChatService, ClaimService, MatchCommandService, MatchingService, MrfAuditLoggerService, ReportCommandService, ReportQueryService } from './application/services';

// Controllers
import { MrfAdminController, MrfHealthController, MrfSupportController, MrfUserController } from './interfaces/controllers';

// Interceptors
import { PiiMaskInterceptor } from './interfaces/interceptors/pii-mask.interceptor';

// Config
import { mrfConfig } from './config/mrf.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [mrfConfig],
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
      entities: [ChatMessageEntity, ClaimEntity, MatchEntity, MrfAuditLogEntity, ReportEntity],
      dbName: process.env.DB_NAME || 'mrf_dev',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      migrations: {
        path: './../../../infra/migrations',
        glob: '*Mrf*.ts',
      },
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
    MrfAuditLoggerService,
    ReportCommandService,
    ReportQueryService,

    // Interceptors
    PiiMaskInterceptor,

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
    MrfAuditLoggerService,

    // Export repositories for other modules
    ReportRepository,
    MatchRepository,
    ClaimRepository,
    ChatMessageRepository,
    MrfAuditLogRepository,
  ],
})
export class AppModule {}
