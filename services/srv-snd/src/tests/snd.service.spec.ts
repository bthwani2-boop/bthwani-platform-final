import { Test, TestingModule } from '@nestjs/testing';
import { SndRequestCommandService } from '../application/services/request-command.service';
import { SndRequestQueryService } from '../application/services/request-query.service';
import { PricingEngineService } from '../application/services/pricing-engine.service';

describe('SND Service', () => {
  let requestCommandService: SndRequestCommandService;
  let requestQueryService: SndRequestQueryService;
  let pricingEngineService: PricingEngineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SndRequestCommandService,
        SndRequestQueryService,
        PricingEngineService,
      ],
    }).compile();

    requestCommandService = module.get<SndRequestCommandService>(SndRequestCommandService);
    requestQueryService = module.get<SndRequestQueryService>(SndRequestQueryService);
    pricingEngineService = module.get<PricingEngineService>(PricingEngineService);
  });

  it('should be defined', () => {
    expect(requestCommandService).toBeDefined();
    expect(requestQueryService).toBeDefined();
    expect(pricingEngineService).toBeDefined();
  });
});

