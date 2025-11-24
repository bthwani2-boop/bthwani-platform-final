import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { AbuseReportEntity, AuditLogEntity, CategoryEntity, ChatMessageEntity, FavoriteEntity, FeeProfileEntity, KnzOrderEntity, ListingEntity } from './infrastructure/entities';

// Infrastructure repositories
import { AbuseReportRepository, AuditLogRepository, CategoryRepository, ChatMessageRepository, FavoriteRepository, FeeProfileRepository, KnzOrderRepository, ListingRepository } from './infrastructure/repositories';

// Application services
import { AbuseModerationService, AuditLoggerService, BrowseService, CategoriesAdminService, ChatService, ExportService, FeesAdminService, MetricsCollectorService, PublicAbuseReportService, PublicListingService, PublicOrderService, ReportingQueryService, SsotBridgeService, WalletBridgeService } from './application/services';

// Controllers
import { AbuseModerationController, CategoriesAdminController, ExportController, FeesAdminController, PublicBrowseController, PublicChatController, PublicListingController, PublicOrderController, PublicReportingController, ReportingQueryController, SsotBridgeController } from './interfaces/controllers';

// Config
import { knzConfig } from './config/knz.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [knzConfig],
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
      entities: [AbuseReportEntity, AuditLogEntity, CategoryEntity, ChatMessageEntity, FavoriteEntity, FeeProfileEntity, KnzOrderEntity, ListingEntity],
      dbName: process.env.DB_NAME || 'bthwani_knz',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    }),
  ],

  controllers: [
    // Public marketplace endpoints
    PublicBrowseController,
    PublicListingController,
    PublicOrderController,
    PublicChatController,
    PublicReportingController,

    // Admin and moderation
    AbuseModerationController,
    CategoriesAdminController,
    FeesAdminController,
    ExportController,
    ReportingQueryController,

    // Bridge services
    SsotBridgeController,
  ],

  providers: [
    // Application services
    AbuseModerationService,
    AuditLoggerService,
    BrowseService,
    CategoriesAdminService,
    ChatService,
    ExportService,
    FeesAdminService,
    MetricsCollectorService,
    PublicAbuseReportService,
    PublicListingService,
    PublicOrderService,
    ReportingQueryService,
    SsotBridgeService,
    WalletBridgeService,

    // Infrastructure repositories
    AbuseReportRepository,
    AuditLogRepository,
    CategoryRepository,
    ChatMessageRepository,
    FavoriteRepository,
    FeeProfileRepository,
    KnzOrderRepository,
    ListingRepository,
  ],

  exports: [
    // Export services for other modules
    BrowseService,
    PublicListingService,
    PublicOrderService,
    ChatService,
    CategoriesAdminService,
    FeesAdminService,
    AuditLoggerService,
    MetricsCollectorService,
    SsotBridgeService,
    WalletBridgeService,

    // Export repositories for other modules
    CategoryRepository,
    ListingRepository,
    KnzOrderRepository,
    ChatMessageRepository,
    FavoriteRepository,
    FeeProfileRepository,
    AbuseReportRepository,
    AuditLogRepository,
  ],
})
export class AppModule {}
