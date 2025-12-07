import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';

// Infrastructure entities
import { EsfAuditLogEntity, EsfChatMessageEntity, EsfConfigEntity, EsfDonorProfileEntity, EsfMatchEntity, EsfRequestEntity } from './infrastructure/entities';

// Infrastructure repositories
import { EsfAuditLogRepository, EsfChatMessageRepository, EsfConfigRepository, EsfDonorProfileRepository, EsfMatchRepository, EsfRequestRepository } from './infrastructure/repositories';

// Application services
import { EsfAuditLogger, EsfChatService, EsfDonorProfileService, EsfExpiryService, EsfMatchingService, EsfMetricsCollector, EsfRequestService } from './application/services';

// Controllers
import { EsfAdminController, EsfHealthController, EsfSupportController, EsfUserController } from './interfaces/controllers';

// Config
import { ESF_CONFIG } from './config/esf.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [() => ESF_CONFIG],
    }),

    // Scheduled jobs
    ScheduleModule.forRoot(),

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
        entities: [EsfAuditLogEntity, EsfChatMessageEntity, EsfConfigEntity, EsfDonorProfileEntity, EsfMatchEntity, EsfRequestEntity],
        dbName: process.env.DB_NAME || 'esf_dev',
        type: 'postgresql',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        migrations: {
          path: './../../../infra/migrations',
          glob: '*Esf*.ts',
        },
      }),
    }),
  ],

  controllers: [
    // User endpoints
    EsfUserController,

    // Admin and support
    EsfAdminController,
    EsfSupportController,
    EsfHealthController,
  ],

  providers: [
    // Application services
    EsfAuditLogger,
    EsfChatService,
    EsfDonorProfileService,
    EsfExpiryService,
    EsfMatchingService,
    EsfMetricsCollector,
    EsfRequestService,

    // Infrastructure repositories
    EsfAuditLogRepository,
    EsfChatMessageRepository,
    EsfConfigRepository,
    EsfDonorProfileRepository,
    EsfMatchRepository,
    EsfRequestRepository,
  ],

  exports: [
    // Export services for other modules
    EsfMatchingService,
    EsfRequestService,
    EsfChatService,
    EsfDonorProfileService,
    EsfAuditLogger,
    EsfMetricsCollector,
    EsfExpiryService,

    // Export repositories for other modules
    EsfRequestRepository,
    EsfMatchRepository,
    EsfDonorProfileRepository,
    EsfChatMessageRepository,
    EsfAuditLogRepository,
    EsfConfigRepository,
  ],
})
export class AppModule {}
