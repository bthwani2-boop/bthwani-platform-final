import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { AssetEntity, AssetAssignmentEntity, DepreciationEntryEntity } from './infrastructure/entities';

// Infrastructure repositories
import {
  AssetRepository,
  AssetAssignmentRepository,
  DepreciationEntryRepository,
} from './infrastructure/repositories';

// Application services
import {
  AssetService,
  AssignmentService,
  DepreciationEngine,
  DepreciationFinIntegrationService,
} from './application/services';

// Controllers
import {
  AssetsAssetController,
  AssetsAssignmentController,
  AssetsDepreciationController,
  AssetsHealthController,
} from './interfaces/controllers';

// Config
import { ASSETS_CONFIG } from './config/assets.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [() => ASSETS_CONFIG],
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 10,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 50,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 200,
      },
    ]),

    // Database entities
    MikroOrmModule.forRootAsync({
      useFactory: () => ({
        entities: [AssetEntity, AssetAssignmentEntity, DepreciationEntryEntity],
        dbName: process.env.DB_NAME || 'assets_dev',
        type: 'postgresql' as const,
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        migrations: {
          path: './../../../infra/migrations',
          glob: '*Assets*.ts',
        },
      }),
    }),
  ],

  controllers: [
    AssetsAssetController,
    AssetsAssignmentController,
    AssetsDepreciationController,
    AssetsHealthController,
  ],

  providers: [
    // Application services
    AssetService,
    AssignmentService,
    DepreciationEngine,
    DepreciationFinIntegrationService,

    // Infrastructure repositories
    AssetRepository,
    AssetAssignmentRepository,
    DepreciationEntryRepository,
  ],

  exports: [
    // Export services for other modules
    AssetService,
    AssignmentService,
    DepreciationEngine,

    // Export repositories for other modules
    AssetRepository,
    AssetAssignmentRepository,
    DepreciationEntryRepository,
  ],
})
export class AppModule {}
