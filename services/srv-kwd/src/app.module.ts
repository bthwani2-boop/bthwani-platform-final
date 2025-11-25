import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { AuditLogEntity, ListingEntity, ModerationLogEntity, RankingConfigEntity, ReportEntity, SkillCatalogEntity } from './infrastructure/entities';

// Infrastructure repositories
import { AuditLogRepository, ListingRepository, ModerationLogRepository, RankingConfigRepository, ReportRepository, SkillCatalogRepository } from './infrastructure/repositories';

// Application services
import { CatalogService, ListingCommandService, ListingQueryService, ModerationService, RankingEngineService, ReportService } from './application/services';

// Controllers
import { KwdAdminController, KwdPublicController, KwdSupportController } from './interfaces/controllers';

// Config
import { kwdConfig } from './config/kwd.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [kwdConfig],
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
      entities: [AuditLogEntity, ListingEntity, ModerationLogEntity, RankingConfigEntity, ReportEntity, SkillCatalogEntity],
      dbName: process.env.DB_NAME || 'bthwani_kwd',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    }),
  ],

  controllers: [
    // Public job listings
    KwdPublicController,

    // Admin and support
    KwdAdminController,
    KwdSupportController,
  ],

  providers: [
    // Application services
    CatalogService,
    ListingCommandService,
    ListingQueryService,
    ModerationService,
    RankingEngineService,
    ReportService,

    // Infrastructure repositories
    AuditLogRepository,
    ListingRepository,
    ModerationLogRepository,
    RankingConfigRepository,
    ReportRepository,
    SkillCatalogRepository,
  ],

  exports: [
    // Export services for other modules
    ListingQueryService,
    ListingCommandService,
    CatalogService,
    RankingEngineService,
    ModerationService,
    ReportService,

    // Export repositories for other modules
    ListingRepository,
    SkillCatalogRepository,
    RankingConfigRepository,
    ReportRepository,
    AuditLogRepository,
    ModerationLogRepository,
  ],
})
export class AppModule {}
