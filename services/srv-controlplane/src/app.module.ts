import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { HttpModule } from '@nestjs/axios';

// Infrastructure entities
import {
  RuntimeVariableEntity,
  FeatureFlagEntity,
  ProviderConfigEntity,
  AuditLogEntity,
  ServiceToggleEntity,
} from './infrastructure/entities';

// Infrastructure repositories
import {
  RuntimeVariableRepository,
  FeatureFlagRepository,
  ProviderConfigRepository,
  ServiceToggleRepository,
  AuditLogRepository,
} from './infrastructure/repositories';

// Application services
import {
  RuntimeVarsService,
  FeatureFlagsService,
  ProvidersService,
  SecurityService,
  AuditService,
} from './application/services';

// Controllers
import {
  RuntimeVariablesController,
  FeatureFlagsController,
  ProvidersController,
  SecurityController,
  AuditController,
  ControlPlaneHealthController,
} from './interfaces/controllers';

// Config
import { CONTROLPLANE_CONFIG } from './config/controlplane.config';

@Module({
  imports: [
    // HTTP client for provider health checks
    HttpModule,

    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [() => CONTROLPLANE_CONFIG],
    }),

    // Rate limiting (stricter for control plane)
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 5,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 30,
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
        entities: [
          RuntimeVariableEntity,
          FeatureFlagEntity,
          ProviderConfigEntity,
          AuditLogEntity,
          ServiceToggleEntity,
        ],
        dbName: process.env.DB_NAME || 'controlplane_dev',
        type: 'postgresql' as const,
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        migrations: {
          path: './../../../infra/migrations',
          glob: '*ControlPlane*.ts',
        },
      }),
    }),
  ],

  controllers: [
    RuntimeVariablesController,
    FeatureFlagsController,
    ProvidersController,
    SecurityController,
    AuditController,
    ControlPlaneHealthController,
  ],

  providers: [
    // Application services
    RuntimeVarsService,
    FeatureFlagsService,
    ProvidersService,
    SecurityService,
    AuditService,

    // Infrastructure repositories
    RuntimeVariableRepository,
    FeatureFlagRepository,
    ProviderConfigRepository,
    ServiceToggleRepository,
    AuditLogRepository,
  ],

  exports: [
    // Export services for other modules
    RuntimeVarsService,
    FeatureFlagsService,
    ProvidersService,
    SecurityService,
    AuditService,

    // Export repositories for other modules
    RuntimeVariableRepository,
    FeatureFlagRepository,
    ProviderConfigRepository,
    ServiceToggleRepository,
    AuditLogRepository,
  ],
})
export class AppModule {}
