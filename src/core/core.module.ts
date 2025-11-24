import { Module, Global, forwardRef } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { LoggerService } from './services/logger.service';
import { StepUpService } from './services/step-up.service';
import { HealthController } from './controllers/health.controller';
import { MetricsController } from './controllers/metrics.controller';
import { StepUpController } from './controllers/step-up.controller';
import { IdempotencyGuard } from './guards/idempotency.guard';
import { RbacGuard } from './guards/rbac.guard';
import { AbacGuard } from './guards/abac.guard';
import { StepUpGuard } from './guards/step-up.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RateLimitGuard } from './guards/rate-limit.guard';
import { LedgerInvariantsGuard } from './guards/ledger-invariants.guard';
import { PrivacyExportGuard } from './guards/privacy-export.guard';
import { AuditImmutableGuard } from './guards/audit-immutable.guard';
import { JwtStrategy } from './strategies/jwt.strategy';
import { OpaGuardService } from '../../../shared/src/services/opa-guard.service';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { TransformInterceptor } from './interceptors/transform.interceptor';
import { TraceInterceptor } from './interceptors/trace.interceptor';
import { MetricsService } from './services/metrics.service';
import { PartnerModule } from '../modules/partner/partner.module';
@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PassportModule,
    forwardRef(() => PartnerModule),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const publicKey = configService.get<string>('JWT_PUBLIC_KEY');
        const secret = configService.get<string>('JWT_SECRET');
        const alg = configService.get<string>('JWT_ALG', 'RS256') as 'RS256' | 'HS256';
        const config: {
          publicKey?: string;
          secret?: string;
          signOptions?: { algorithm: 'RS256' | 'HS256' };
        } = {};
        if (publicKey) {
          config.publicKey = publicKey;
        }
        if (secret) {
          config.secret = secret;
        }
        config.signOptions = { algorithm: alg };
        return config;
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [HealthController, MetricsController, StepUpController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    Reflector,
    {
      provide: APP_INTERCEPTOR,
      useFactory: (reflector: Reflector) => new ClassSerializerInterceptor(reflector),
      inject: [Reflector],
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TraceInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: IdempotencyGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RbacGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AbacGuard,
    },
    {
      provide: APP_GUARD,
      useClass: StepUpGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },
    {
      provide: APP_GUARD,
      useClass: LedgerInvariantsGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PrivacyExportGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AuditImmutableGuard,
    },
    JwtStrategy,
    LoggerService,
    MetricsService,
    StepUpService,
    OpaGuardService,
  ],
  exports: [LoggerService, MetricsService, Reflector, JwtModule, PassportModule],
})
export class CoreModule {}
