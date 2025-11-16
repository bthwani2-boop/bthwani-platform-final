import { Test, TestingModule } from '@nestjs/testing';
import { PassengerCommandService } from '../application/services/passenger-command.service';
import { CaptainCommandService } from '../application/services/captain-command.service';
import { PricingEngineService } from '../application/services/pricing-engine.service';

describe('AMN Service', () => {
  let passengerCommandService: PassengerCommandService;
  let captainCommandService: CaptainCommandService;
  let pricingEngineService: PricingEngineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PassengerCommandService,
        CaptainCommandService,
        PricingEngineService,
      ],
    }).compile();

    passengerCommandService = module.get<PassengerCommandService>(PassengerCommandService);
    captainCommandService = module.get<CaptainCommandService>(CaptainCommandService);
    pricingEngineService = module.get<PricingEngineService>(PricingEngineService);
  });

  it('should be defined', () => {
    expect(passengerCommandService).toBeDefined();
    expect(captainCommandService).toBeDefined();
    expect(pricingEngineService).toBeDefined();
  });
});

