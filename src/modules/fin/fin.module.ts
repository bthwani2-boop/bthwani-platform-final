import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import {
  LedgerAccountEntity,
  JournalEntryEntity,
  JournalLineEntity,
  PartyEntity,
  BankTransferEntity,
} from '../../../services/srv-fin/src/infrastructure/entities';
import {
  LedgerAccountRepository,
  JournalEntryRepository,
  JournalLineRepository,
  PartyRepository,
  BankTransferRepository,
} from '../../../services/srv-fin/src/infrastructure/repositories';
import {
  PostingEngine,
  LedgerAccountService,
  PartyService,
  ExportService,
} from '../../../services/srv-fin/src/application/services';
import {
  FinJournalController,
  FinLedgerController,
  FinPartyController,
  FinExportController,
} from '../../../services/srv-fin/src/interfaces/controllers';

@Module({
  imports: [
    MikroOrmModule.forFeature([
      LedgerAccountEntity,
      JournalEntryEntity,
      JournalLineEntity,
      PartyEntity,
      BankTransferEntity,
    ]),
  ],
  controllers: [
    FinJournalController,
    FinLedgerController,
    FinPartyController,
    FinExportController,
  ],
  providers: [
    LedgerAccountRepository,
    JournalEntryRepository,
    JournalLineRepository,
    PartyRepository,
    BankTransferRepository,
    PostingEngine,
    LedgerAccountService,
    PartyService,
    ExportService,
  ],
  exports: [
    PostingEngine,
    LedgerAccountService,
    PartyService,
    ExportService,
  ],
})
export class FinModule {}

