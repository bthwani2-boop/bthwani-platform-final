import { Test, TestingModule } from '@nestjs/testing';
import { ListingCommandService } from '../application/services/listing-command.service';
import { ListingQueryService } from '../application/services/listing-query.service';
import { RankingEngineService } from '../application/services/ranking-engine.service';

describe('KWD Service', () => {
  let listingCommandService: ListingCommandService;
  let listingQueryService: ListingQueryService;
  let rankingEngineService: RankingEngineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListingCommandService,
        ListingQueryService,
        RankingEngineService,
      ],
    }).compile();

    listingCommandService = module.get<ListingCommandService>(ListingCommandService);
    listingQueryService = module.get<ListingQueryService>(ListingQueryService);
    rankingEngineService = module.get<RankingEngineService>(RankingEngineService);
  });

  it('should be defined', () => {
    expect(listingCommandService).toBeDefined();
    expect(listingQueryService).toBeDefined();
    expect(rankingEngineService).toBeDefined();
  });
});

