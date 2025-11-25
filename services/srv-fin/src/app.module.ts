import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure entities
import { BankTransferEntity, JournalEntryEntity, JournalLineEntity, LedgerAccountEntity, PartyEntity } from './infrastructure/entities';

// Infrastructure repositories
import { BankTransferRepository, JournalEntryRepository, JournalLineRepository, LedgerAccountRepository, PartyRepository } from './infrastructure/repositories';

// Application services
import { CoaAccountService, ExportServiceService, LedgerAccountService, PartyService, PostingEngineService } from './application/services';

// Controllers
import { FinExportController, FinJournalController, FinLedgerController, FinPartyController } from './interfaces/controllers';

// Config
import { finConfig } from './config/fin.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [finConfig],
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

    // Scheduling for background jobs (financial reports, reconciliation)
    ScheduleModule.forRoot(),

    // Database entities
    MikroOrmModule.forRoot({
      entities: [BankTransferEntity, JournalEntryEntity, JournalLineEntity, LedgerAccountEntity, PartyEntity],
      dbName: process.env.DB_NAME || 'bthwani_fin',
      type: 'postgresql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    }),
  ],

  controllers: [
    // Financial operations
    FinJournalController,
    FinLedgerController,
    FinPartyController,
    FinExportController,
  ],

  providers: [
    // Application services
    CoaAccountService,
    ExportServiceService,
    LedgerAccountService,
    PartyService,
    PostingEngineService,

    // Infrastructure repositories
    BankTransferRepository,
    JournalEntryRepository,
    JournalLineRepository,
    LedgerAccountRepository,
    PartyRepository,
  ],

  exports: [
    // Export services for other modules
    CoaAccountService,
    PostingEngineService,
    LedgerAccountService,
    PartyService,
    ExportServiceService,

    // Export repositories for other modules
    JournalEntryRepository,
    JournalLineRepository,
    LedgerAccountRepository,
    PartyRepository,
    BankTransferRepository,
  ],
})
export class AppModule {}
