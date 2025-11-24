import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

// Domain modules
import { ThwaniModule } from './application/thwani/thwani.module';

// Infrastructure
import { OrderEntity, OrderChatMessageEntity, OrderNoteEntity, DshCategoryEntity, SheinRequestEntity, StoreEntity } from './infrastructure/entities';
import { OrderRepository, OrderChatMessageRepository, OrderNoteRepository, DshCategoryRepository, SheinRequestRepository, StoreRepository } from './infrastructure/repositories';

// Application services
import { DshOrdersService, DshCaptainsService, DshPartnersService, DshCustomersService, DshIncentivesService, DshOrderChatService, DshOrderNotesService, DshCategoryService, SheinRequestService, DshStoreService } from './application/services';

// Infrastructure services
import { MetricsService } from './infrastructure/services/metrics.service';
import { CacheService } from './infrastructure/services/cache.service';

// Controllers
import { DshOrdersController, DshOrdersApiController, DshCaptainsController, DshCaptainApiController, DshCaptainAltController, DshPartnersController, DshPartnerOrdersApiController, DshPartnersApiController, DshPartnerAltController, DshCustomersController, DshOrderChatController, DshOrderNotesController, DshCategoriesController, DshMiscApiController, DshHrApiController, SheinRequestController, MonitoringController } from './interfaces/controllers';

// Config
import { dshConfig } from './config/dsh.config';
import { dshIncentivesConfig } from './config/dsh-incentives.config';

// Middleware
import { PrivacyMiddleware } from './infrastructure/middleware/privacy.middleware';

// Filters & Interceptors
import { GlobalExceptionFilter } from './infrastructure/filters/global-exception.filter';
import { LoggingInterceptor } from './infrastructure/interceptors/logging.interceptor';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [dshConfig, dshIncentivesConfig],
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
      entities: [OrderEntity, OrderChatMessageEntity, OrderNoteEntity, DshCategoryEntity, SheinRequestEntity, StoreEntity],
      dbName: process.env.DB_NAME || 'bthwani_dsh',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    }),

    // Feature modules
    ThwaniModule,
  ],

  controllers: [
    // Order management
    DshOrdersController,
    DshOrdersApiController,

    // Monitoring
    MonitoringController,

    // Captain management
    DshCaptainsController,
    DshCaptainApiController,
    DshCaptainAltController,

    // Partner management
    DshPartnersController,
    DshPartnerOrdersApiController,
    DshPartnersApiController,
    DshPartnerAltController,

    // Customer management
    DshCustomersController,

    // Communication
    DshOrderChatController,
    DshOrderNotesController,

    // Categories and misc
    DshCategoriesController,
    DshMiscApiController,
    DshHrApiController,

    // Shein integration
    SheinRequestController,
  ],

  providers: [
    // Application services
    DshOrdersService,
    DshCaptainsService,
    DshPartnersService,
    DshCustomersService,
    DshIncentivesService,
    DshOrderChatService,
    DshOrderNotesService,
    DshCategoryService,
    SheinRequestService,
    DshStoreService,

    // Infrastructure repositories
    OrderRepository,
    OrderChatMessageRepository,
    OrderNoteRepository,
    DshCategoryRepository,
    SheinRequestRepository,
    StoreRepository,
  ],

  exports: [
    // Application services
    DshOrdersService,
    DshCaptainsService,
    DshPartnersService,
    DshCustomersService,
    DshIncentivesService,
    DshOrderChatService,
    DshOrderNotesService,
    DshCategoryService,
    SheinRequestService,
    DshStoreService,

    // Infrastructure services
    MetricsService,
    CacheService,

    // Global filters and interceptors
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },

    // Export repositories for other modules
    OrderRepository,
    OrderChatMessageRepository,
    OrderNoteRepository,
    DshCategoryRepository,
    SheinRequestRepository,
    StoreRepository,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(PrivacyMiddleware)
      .forRoutes('*'); // Apply to all routes
  }
}
