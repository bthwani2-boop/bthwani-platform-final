import { Test, TestingModule } from '@nestjs/testing';
import { AccountService } from '../application/services/account.service';
import { LedgerEngine } from '../application/services/ledger-engine.service';
import { TransferService } from '../application/services/transfer.service';

describe('WLT Service', () => {
  let accountService: AccountService;
  let ledgerEngine: LedgerEngine;
  let transferService: TransferService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountService,
        LedgerEngine,
        TransferService,
      ],
    }).compile();

    accountService = module.get<AccountService>(AccountService);
    ledgerEngine = module.get<LedgerEngine>(LedgerEngine);
    transferService = module.get<TransferService>(TransferService);
  });

  it('should be defined', () => {
    expect(accountService).toBeDefined();
    expect(ledgerEngine).toBeDefined();
    expect(transferService).toBeDefined();
  });
});

