import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { AccountEntity, JournalEntryEntity, HoldEntity, SettlementBatchEntity, IdempotencyEntity, RuntimeConfigEntity, AuditLogEntity, PaymentIntentEntity, SubscriptionEntity, SubscriptionInvoiceEntity } from './infrastructure/entities';

// Infrastructure repositories
import { AccountRepository, JournalEntryRepository, HoldRepository, SettlementBatchRepository, IdempotencyRepository, RuntimeConfigRepository, AuditLogRepository, PaymentIntentRepository, SubscriptionRepository, SubscriptionInvoiceRepository } from './infrastructure/repositories';

// Application services
import { AccountService, SubscriptionService, SubscriptionBillingService, CoaMappingService, LedgerEngine, TransferService, HoldService, BalanceService, SettlementService, ProvidersService, ReconciliationService, CodPolicyService, ConfigService, ExportService, AuditLoggerService, MetricsAdapterService, IdempotencyService, OpaGuardService, PaymentIntentService } from './application/services';

// Controllers
import { WltAccountsController, WltPaymentsController, WltSettlementsController, WltConfigController, WltSupportController, WltCodController, WltExportsController, WltPartnersController, WltSubscriptionsController, WltPaymentIntentsController } from './interfaces/controllers';

// Config
import { wltConfig } from './config/wlt.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [wltConfig],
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
      entities: [AccountEntity, JournalEntryEntity, HoldEntity, SettlementBatchEntity, IdempotencyEntity, RuntimeConfigEntity, AuditLogEntity, PaymentIntentEntity, SubscriptionEntity, SubscriptionInvoiceEntity],
      dbName: process.env.DB_NAME || 'bthwani_wlt',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    }),
  ],

  controllers: [
    // Account management
    WltAccountsController,

    // Payment operations
    WltPaymentsController,
    WltPaymentIntentsController,

    // Settlements and financial operations
    WltSettlementsController,

    // Configuration and admin
    WltConfigController,
    WltCodController,
    WltExportsController,
    WltPartnersController,
    WltSubscriptionsController,

    // Support
    WltSupportController,
  ],

  providers: [
    // Core financial services
    AccountService,
    LedgerEngine,
    TransferService,
    HoldService,
    BalanceService,
    SettlementService,
    ProvidersService,
    ReconciliationService,
    CodPolicyService,
    ConfigService,
    ExportService,

    // Security and audit
    AuditLoggerService,
    MetricsAdapterService,
    IdempotencyService,
    OpaGuardService,

    // Subscription management
    SubscriptionService,
    SubscriptionBillingService,
    CoaMappingService,

    // Payment intents
    PaymentIntentService,

    // Infrastructure repositories
    AccountRepository,
    JournalEntryRepository,
    HoldRepository,
    SettlementBatchRepository,
    IdempotencyRepository,
    RuntimeConfigRepository,
    AuditLogRepository,
    PaymentIntentRepository,
    SubscriptionRepository,
    SubscriptionInvoiceRepository,
  ],

  exports: [
    // Export services for other modules
    AccountService,
    TransferService,
    HoldService,
    BalanceService,
    SettlementService,
    ProvidersService,
    ConfigService,
    LedgerEngine,
    SubscriptionService,
    CoaMappingService,
    PaymentIntentService,
    IdempotencyService,

    // Export repositories for other modules
    AccountRepository,
    JournalEntryRepository,
    HoldRepository,
    SettlementBatchRepository,
    IdempotencyRepository,
    RuntimeConfigRepository,
    AuditLogRepository,
    PaymentIntentRepository,
    SubscriptionRepository,
    SubscriptionInvoiceRepository,
  ],
})
export class AppModule {}
