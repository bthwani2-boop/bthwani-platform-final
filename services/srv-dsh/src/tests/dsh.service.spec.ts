import { Test, TestingModule } from '@nestjs/testing';
import { DshOrdersService } from '../application/services/dsh-orders.service';
import { DshPartnersService } from '../application/services/dsh-partners.service';
import { DshCaptainsService } from '../application/services/dsh-captains.service';

describe('DSH Service', () => {
  let ordersService: DshOrdersService;
  let partnersService: DshPartnersService;
  let captainsService: DshCaptainsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DshOrdersService,
        DshPartnersService,
        DshCaptainsService,
      ],
    }).compile();

    ordersService = module.get<DshOrdersService>(DshOrdersService);
    partnersService = module.get<DshPartnersService>(DshPartnersService);
    captainsService = module.get<DshCaptainsService>(DshCaptainsService);
  });

  it('should be defined', () => {
    expect(ordersService).toBeDefined();
    expect(partnersService).toBeDefined();
    expect(captainsService).toBeDefined();
  });
});

