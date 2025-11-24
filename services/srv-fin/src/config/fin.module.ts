import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';

// Entities
import {
  LedgerAccountEntity,
  JournalEntryEntity,
  JournalLineEntity,
  PartyEntity,
  BankTransferEntity,
} from '../infrastructure/entities';

// Repositories
import {
  LedgerAccountRepository,
  JournalEntryRepository,
  JournalLineRepository,
  PartyRepository,
  BankTransferRepository,
} from '../infrastructure/repositories';

// Services
import {
  LedgerAccountService,
  PostingEngineService,
  CoaAccountService,
  PartyService,
  ExportService,
} from '../application/services';

// Controllers
import {
  FinLedgerController,
  FinJournalController,
  FinPartyController,
  FinExportController,
} from '../interfaces/controllers';

@Module({
  imports: [
    ConfigModule,
    MikroOrmModule.forFeature([
      LedgerAccountEntity,
      JournalEntryEntity,
      JournalLineEntity,
      PartyEntity,
      BankTransferEntity,
    ]),
  ],
  controllers: [
    FinLedgerController,
    FinJournalController,
    FinPartyController,
    FinExportController,
  ],
  providers: [
    // Repositories
    LedgerAccountRepository,
    JournalEntryRepository,
    JournalLineRepository,
    PartyRepository,
    BankTransferRepository,

    // Services
    LedgerAccountService,
    PostingEngineService,
    CoaAccountService,
    PartyService,
    ExportService,
  ],
  exports: [
    // Services
    LedgerAccountService,
    PostingEngineService,
    CoaAccountService,
    PartyService,
    ExportService,

    // Repositories
    LedgerAccountRepository,
    JournalEntryRepository,
    JournalLineRepository,
    PartyRepository,
    BankTransferRepository,
  ],
})
export class FinModule {}
