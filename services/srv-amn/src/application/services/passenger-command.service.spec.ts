import { Test, TestingModule } from '@nestjs/testing';
import { PassengerCommandService } from './passenger-command.service';

describe('PassengerCommandService', () => {
  let service: PassengerCommandService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PassengerCommandService],
    }).compile();

    service = module.get<PassengerCommandService>(PassengerCommandService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

