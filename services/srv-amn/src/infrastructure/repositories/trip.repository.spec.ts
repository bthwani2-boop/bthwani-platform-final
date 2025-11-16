import { Test, TestingModule } from '@nestjs/testing';
import { TripRepository } from './trip.repository';

describe('TripRepository', () => {
  let repository: TripRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TripRepository],
    }).compile();

    repository = module.get<TripRepository>(TripRepository);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });
});

